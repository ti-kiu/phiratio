"use client";

import Link from "next/link";
import { Camera, Grid3x3, ImageIcon, Info, Lock, Maximize2, Minus, Plus, Upload } from "lucide-react";
import { useEffect, useMemo, useRef, useState, useSyncExternalStore, type PointerEvent, type ReactNode } from "react";
import sample from "@/data/sample-face.json";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { AGE_NOTE, ARTWORK_CAPTION, DROP_FORMATS, DROP_LEAD_FINE, DROP_LEAD_TOUCH, FREE_LINE, PHOTO_TIP, PRIVACY_NOTE } from "@/lib/copy";
import { PhotoReadError, readPhotoFile } from "@/lib/decode-image";
import { barPositions, measureAll, referenceGrid, rollFrame, type LandmarkMap, type MeasurementRow, type Point } from "@/lib/geometry";
import { AGE_STORAGE_KEY, readLicense, subscribeLicense, type StoredLicense } from "@/lib/license";
import { LM, placementLandmarks } from "@/lib/landmarks";
import {
  DEFAULT_WINDOW_ID,
  DESIGN_REFERENCE_SENTENCE,
  formatCatalogReference,
  formatSigned,
  formatValue,
  measurements,
  referenceFor,
  rowById,
  windowAboutLabel,
  windowById,
  type WindowId,
} from "@/lib/measurements";
import { price, UNLOCK_NAME } from "@/lib/pricing";
import { track } from "@/lib/analytics";

// Prices, when shown, are read from the plan contract in lib/pricing. Do not hard-code an amount here.

const EQUAL_THIRD = 1 / 3;
const PASS_GAP = 0.05;
const NEAR_GAP = 0.15;
const SHARE_BAR_SPAN = 0.4;
const YAW_TIP =
  "Keep the face square to the camera. Turning the head left or right can make the two sides look unequal even after roll correction.";
// Reference figures are derived from the locked measurement catalog (same rule as
// app/about/page.tsx) so the copy guard stays green and the numbers can't drift.
const FLW_ROW = rowById("face-length-over-width");
const PHI_NOTE_TEXT = FLW_ROW ? formatCatalogReference(referenceFor(FLW_ROW, "hairline-to-chin")) : "";
const VISIBLE_NOTE_TEXT = FLW_ROW ? formatCatalogReference(referenceFor(FLW_ROW, "visible-forehead-to-chin")) : "";
const OVERLAY_NOTE = `Visual guide only. Not a ${PHI_NOTE_TEXT} or ${VISIBLE_NOTE_TEXT} row.`;

const SYMMETRY_IDS = [
  "photo-left-over-photo-right-eye-width",
  "photo-left-over-photo-right-brow-height",
  "photo-left-over-photo-right-mouth-corner-height",
] as const;

const MIDFACE_ID = "mid-face-over-lower-face";

const FACE_LENGTH_ROW_ID = "face-length-over-width";

const FIFTH_IDS = [
  "inter-eye-distance-over-eye-width",
  "face-width-over-five-eye-width",
  "outer-eye-width-over-face-width",
] as const;

export const EMBED_SECTIONS = {
  symmetry: [
    { key: "upload-landmarks", title: "Upload and confirm the landmarks" },
    { key: "mirror-checks", title: "Three mirror checks on this photo" },
    { key: "turned-head", title: "Turned head versus a real difference" },
    { key: "pass-near-miss", title: "Pass, near, or miss" },
    { key: "export", title: "Export the record" },
  ],
  thirds: [
    { key: "upload-eye-line", title: "Upload and level the eye line" },
    { key: "upper-middle-lower", title: "Upper, middle, and lower thirds" },
    { key: "mid-face", title: "Mid-face over lower-face" },
    { key: "overlay", title: "Thirds and fifths overlay" },
    { key: "export", title: "Export the record" },
  ],
  shape: [
    { key: "upload-landmarks", title: "Upload and place the landmarks" },
    { key: "four-widths", title: "Read the four widths from the placed points" },
  ],
} as const;

export type EmbedMode = keyof typeof EMBED_SECTIONS;
export type EmbedSectionKey = (typeof EMBED_SECTIONS)[EmbedMode][number]["key"];
export type EmbedCloseness = "pending" | "pass" | "near" | "miss";

export type EmbedThirds = {
  upper: number;
  middle: number;
  lower: number;
};

export type EmbedResultRow = {
  id: string;
  name: string;
  status: "value" | "empty";
  value: number | null;
  reference: number | null;
  referenceLabel: string;
  difference: number | null;
  emptyText: string | null;
  badge: string;
  interpretation: string | null;
  barHalfSpan: number;
};

export type EmbedResultPayload = {
  mode: EmbedMode;
  ready: boolean;
  reason: string | null;
  closeness: EmbedCloseness;
  eyeLineLevel: boolean;
  rollDegrees: number | null;
  windowId: WindowId;
  rows: EmbedResultRow[];
  thirds: EmbedThirds | null;
  fifths: EmbedResultRow[];
};

export type EmbedSlot = ReactNode | ((result: EmbedResultPayload) => ReactNode);
export type EmbedSectionSlots = Partial<Record<EmbedSectionKey, EmbedSlot>>;

export type EmbedMeasureProps = {
  mode: EmbedMode;
  /** Extra copy for a named section. The tool, result, and export gate still render. */
  sections?: EmbedSectionSlots;
  title?: ReactNode;
};

type PhotoState = {
  url: string;
  width: number;
  height: number;
  hadAlpha: boolean;
  name: string;
  kind: "sample" | "upload";
};

function reportCalculatorStep(name: "task_start" | "task_complete" | "export", reason?: string) {
  if (typeof window === "undefined") return;
  track(reason ? { name, reason } : { name });
  try {
    const clarity = (window as Window & { clarity?: (action: string, step: string, value?: string) => void }).clarity;
    clarity?.("event", name);
    clarity?.("set", "funnel_step", name);
  } catch {
    // A blocked tag must not drop the recorded step.
  }
}

function closenessWord(closeness: EmbedCloseness) {
  if (closeness === "pass") return "Pass";
  if (closeness === "near") return "Near";
  if (closeness === "miss") return "Miss";
  return "Not ready";
}

function gapLabel(difference: number | null): EmbedCloseness {
  if (difference === null || !Number.isFinite(difference)) return "pending";
  const gap = Math.abs(difference);
  if (gap <= PASS_GAP) return "pass";
  if (gap <= NEAR_GAP) return "near";
  return "miss";
}

function worst(labels: EmbedCloseness[]): EmbedCloseness {
  if (labels.length === 0 || labels.some((label) => label === "pending")) return "pending";
  if (labels.some((label) => label === "miss")) return "miss";
  if (labels.some((label) => label === "near")) return "near";
  return "pass";
}

function toEmbedRow(row: MeasurementRow, windowId: WindowId): EmbedResultRow {
  const entry = rowById(row.id);
  return {
    id: row.id,
    name: row.name,
    status: row.status,
    value: row.value,
    reference: row.reference,
    referenceLabel: entry ? formatCatalogReference(referenceFor(entry, windowId)) : formatValue(row.reference ?? 0),
    difference: row.difference,
    emptyText: row.emptyText,
    badge: row.badge,
    interpretation: row.interpretation,
    barHalfSpan: row.barHalfSpan,
  };
}

function pickRows(rows: MeasurementRow[], ids: readonly string[], windowId: WindowId): EmbedResultRow[] {
  return ids.map((id) => {
    const row = rows.find((item) => item.id === id);
    if (!row) {
      return {
        id,
        name: id,
        status: "empty",
        value: null,
        reference: null,
        referenceLabel: "",
        difference: null,
        emptyText: "Place the remaining points to measure this.",
        badge: "",
        interpretation: null,
        barHalfSpan: SHARE_BAR_SPAN,
      };
    }
    return toEmbedRow(row, windowId);
  });
}

function thirdShares(landmarks: LandmarkMap, windowId: WindowId): EmbedThirds | null {
  const frame = rollFrame(landmarks);
  if (!frame.ready) return null;
  const source = frame.corrected;
  const top = source[windowById(windowId).topLandmark];
  const menton = source[LM.menton];
  const subnasale = source[LM.subnasale];
  const browLeft = source[LM.browLeft];
  const browRight = source[LM.browRight];
  if (!top || !menton || !subnasale || !browLeft || !browRight) return null;
  const browY = (browLeft.y + browRight.y) / 2;
  const upper = Math.abs(browY - top.y);
  const middle = Math.abs(subnasale.y - browY);
  const lower = Math.abs(menton.y - subnasale.y);
  const total = upper + middle + lower;
  if (!(total > 0)) return null;
  return { upper: upper / total, middle: middle / total, lower: lower / total };
}

export function buildEmbedResult(
  mode: EmbedMode,
  landmarks: LandmarkMap,
  windowId: WindowId,
  mouthOpen: boolean,
): EmbedResultPayload {
  const measured = measureAll(landmarks, windowId, mouthOpen);
  const frame = rollFrame(landmarks);
  const symmetryRows = pickRows(measured, SYMMETRY_IDS, windowId);
  const midfaceRows = pickRows(measured, [MIDFACE_ID], windowId);
  const fifths = pickRows(measured, FIFTH_IDS, windowId);
  const shares = thirdShares(landmarks, windowId);
  const shapeRows = pickRows(measured, [FACE_LENGTH_ROW_ID], windowId);
  const shapeAnchorsPlaced = Boolean(
    landmarks[windowById(windowId).topLandmark] &&
      landmarks[LM.menton] &&
      landmarks[LM.zygionLeft] &&
      landmarks[LM.zygionRight] &&
      landmarks[LM.exocanthionLeft] &&
      landmarks[LM.exocanthionRight],
  );
  const labels: EmbedCloseness[] =
    mode === "symmetry"
      ? symmetryRows.map((row) => gapLabel(row.status === "value" ? row.difference : null))
      : mode === "shape"
        ? shapeAnchorsPlaced
          ? ["pass", "pass", "pass", "pass"]
          : []
        : shares
          ? [
              gapLabel(shares.upper - EQUAL_THIRD),
              gapLabel(shares.middle - EQUAL_THIRD),
              gapLabel(shares.lower - EQUAL_THIRD),
              gapLabel(midfaceRows[0]?.status === "value" ? midfaceRows[0].difference : null),
            ]
          : [];
  const expected = mode === "symmetry" ? SYMMETRY_IDS.length : 4;
  const complete = labels.length === expected && labels.every((label) => label !== "pending");
  const closeness = complete ? worst(labels) : "pending";
  return {
    mode,
    ready: closeness !== "pending",
    reason: closeness === "pending" ? null : `${mode}:${closeness}`,
    closeness,
    eyeLineLevel: frame.ready,
    rollDegrees: frame.ready ? (frame.roll * 180) / Math.PI : null,
    windowId,
    rows: mode === "symmetry" ? symmetryRows : mode === "shape" ? shapeRows : midfaceRows,
    thirds: shares,
    fifths,
  };
}

function renderSlot(slot: EmbedSlot | undefined, result: EmbedResultPayload) {
  if (!slot) return null;
  return typeof slot === "function" ? slot(result) : slot;
}

function IntervalBar({ value, reference, halfSpan }: { value: number; reference: number; halfSpan: number }) {
  const pos = barPositions(value, reference, halfSpan);
  return (
    <div className="relative mt-3 h-4" aria-hidden="true">
      <div className="absolute inset-x-0 top-1/2 h-px -translate-y-1/2 bg-[#ddd6c8]" />
      <div className="absolute top-0 h-4 w-px bg-ink" style={{ left: `${pos.reference * 100}%` }} />
      <div
        className="absolute top-1/2 h-2.5 w-2.5 -translate-x-1/2 -translate-y-1/2 rounded-full bg-gold"
        style={{ left: `${pos.measured * 100}%` }}
      />
    </div>
  );
}

function RowReadout({ row }: { row: EmbedResultRow }) {
  return (
    <article data-measurement={row.id} className="border-b border-line py-4">
      <div className="flex items-start justify-between gap-3">
        <h3 className="font-sans text-[15px] font-semibold leading-6 text-ink">{row.name}</h3>
        {row.badge ? <span className="shrink-0 text-right text-[11px] font-semibold tracking-wide text-muted">{row.badge}</span> : null}
      </div>
      {row.status !== "value" || row.value === null ? (
        <p className="mt-3 text-sm text-ink">{row.emptyText}</p>
      ) : (
        <>
          <dl className="mt-3 grid grid-cols-3 gap-2 text-sm">
            <div>
              <dt className="text-muted">Value</dt>
              <dd className="font-semibold tabular-nums text-ink">{formatValue(row.value)}</dd>
            </div>
            <div>
              <dt className="text-muted">Reference</dt>
              <dd className="font-semibold tabular-nums text-ink">{row.referenceLabel}</dd>
            </div>
            <div>
              <dt className="text-muted">Difference</dt>
              <dd className="font-semibold tabular-nums text-ink">{formatSigned(row.difference ?? 0)}</dd>
            </div>
          </dl>
          {row.reference !== null ? <IntervalBar value={row.value} reference={row.reference} halfSpan={row.barHalfSpan} /> : null}
          {row.interpretation ? <p className="mt-3 text-sm leading-6 text-ink">{row.interpretation}</p> : null}
        </>
      )}
    </article>
  );
}

function ShareReadout({ label, value }: { label: string; value: number }) {
  const difference = value - EQUAL_THIRD;
  return (
    <article className="border-b border-line py-4" data-third={label}>
      <h3 className="font-sans text-[15px] font-semibold text-ink">{label}</h3>
      <dl className="mt-3 grid grid-cols-3 gap-2 text-sm">
        <div>
          <dt className="text-muted">Share</dt>
          <dd className="font-semibold tabular-nums text-ink">{formatValue(value)}</dd>
        </div>
        <div>
          <dt className="text-muted">Equal split</dt>
          <dd className="font-semibold tabular-nums text-ink">{formatValue(EQUAL_THIRD)}</dd>
        </div>
        <div>
          <dt className="text-muted">Difference</dt>
          <dd className="font-semibold tabular-nums text-ink">{formatSigned(difference)}</dd>
        </div>
      </dl>
      <IntervalBar value={value} reference={EQUAL_THIRD} halfSpan={SHARE_BAR_SPAN} />
    </article>
  );
}

export function EmbedExportGate({
  licensed,
  canExport,
  hadAlpha,
  onPreview,
  onHd,
  onPdf,
}: {
  licensed: boolean;
  canExport: boolean;
  hadAlpha: boolean;
  onPreview: () => void;
  onHd: () => void;
  onPdf: () => void;
}) {
  return (
    <div className="grid gap-3" data-export-gate="true">
      <p className="text-sm font-semibold text-ink">{FREE_LINE}</p>
      <Button variant="outline" disabled={!canExport} onClick={onPreview}>
        Export a preview with watermark
      </Button>
      {licensed ? (
        <>
          <p className="text-sm text-ink">Full export is unlocked on this browser.</p>
          <Button disabled={!canExport} onClick={onHd}>
            Download HD PNG{hadAlpha ? " (alpha kept)" : ""}
          </Button>
          <Button variant="outline" disabled={!canExport} onClick={onPdf}>
            Download PDF report
          </Button>
        </>
      ) : (
        <>
          <Link
            href="/pricing/"
            data-testid="export-upgrade"
            className="inline-flex h-12 items-center justify-center rounded-lg bg-gold px-4 text-[15px] font-semibold text-gold-ink"
          >
            {UNLOCK_NAME}
          </Link>
          <p className="text-sm leading-6 text-muted">High-resolution export and the PDF report are part of the one-time unlock.</p>
          <p className="text-sm leading-6 text-muted">One-time unlock, {price.label}.</p>
          <p>
            <Link href="/pricing/" data-testid="open-plans" className="text-link underline underline-offset-4">
              Open the plans
            </Link>
          </p>
        </>
      )}
    </div>
  );
}

export function EmbedMeasure({ mode, sections, title }: EmbedMeasureProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const photoRef = useRef<PhotoState | null>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const pending = useRef<(() => void) | null>(null);
  const dragId = useRef<string | null>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const resultRecorded = useRef(false);
  const [photo, setPhoto] = useState<PhotoState | null>(null);
  const [landmarks, setLandmarks] = useState<LandmarkMap>({});
  const [skipped, setSkipped] = useState<string[]>([]);
  const [mouthOpen, setMouthOpen] = useState(false);
  const [windowId, setWindowId] = useState<WindowId>(DEFAULT_WINDOW_ID);
  const [showGrid, setShowGrid] = useState(true);
  const [zoom, setZoom] = useState<number | "fit">("fit");
  const [fitScale, setFitScale] = useState(1);
  const [selected, setSelected] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState<string | null>(null);
  const [ageOpen, setAgeOpen] = useState(false);
  const [cameraOpen, setCameraOpen] = useState(false);
  const [cameraError, setCameraError] = useState<string | null>(null);
  const [dragOver, setDragOver] = useState(false);
  const license = useSyncExternalStore(subscribeLicense, readLicense, () => null);
  const payload = useMemo(
    () => buildEmbedResult(mode, landmarks, windowId, mouthOpen),
    [mode, landmarks, windowId, mouthOpen],
  );
  const plan = EMBED_SECTIONS[mode];

  useEffect(() => {
    const element = stageRef.current;
    if (!element || !photo) return;
    const update = () => {
      const rect = element.getBoundingClientRect();
      const next = Math.min(rect.width / photo.width, rect.height / photo.height);
      setFitScale(next > 0 && Number.isFinite(next) ? next : 1);
    };
    const observer = new ResizeObserver(update);
    observer.observe(element);
    return () => observer.disconnect();
  }, [photo]);

  useEffect(() => {
    if (!cameraOpen) return;
    let cancelled = false;
    const request = navigator.mediaDevices?.getUserMedia
      ? navigator.mediaDevices.getUserMedia({ video: { facingMode: "user" }, audio: false })
      : Promise.reject(new Error("camera"));
    request
      .then((stream) => {
        if (cancelled) {
          stream.getTracks().forEach((trackItem) => trackItem.stop());
          return;
        }
        streamRef.current = stream;
        if (videoRef.current) videoRef.current.srcObject = stream;
      })
      .catch(() => setCameraError("The camera is unavailable. You can upload a photo instead."));
    return () => {
      cancelled = true;
      streamRef.current?.getTracks().forEach((trackItem) => trackItem.stop());
      streamRef.current = null;
    };
  }, [cameraOpen]);

  useEffect(() => {
    function onKey(event: KeyboardEvent) {
      if (!selected || !photo) return;
      const target = event.target as HTMLElement | null;
      if (target && (target.tagName === "INPUT" || target.tagName === "TEXTAREA" || target.tagName === "SELECT")) return;
      const step = event.shiftKey ? 10 : 1;
      const delta =
        event.key === "ArrowLeft"
          ? { x: -step, y: 0 }
          : event.key === "ArrowRight"
            ? { x: step, y: 0 }
            : event.key === "ArrowUp"
              ? { x: 0, y: -step }
              : event.key === "ArrowDown"
                ? { x: 0, y: step }
                : null;
      if (!delta) return;
      event.preventDefault();
      setLandmarks((current) => {
        const point = current[selected];
        if (!point) return current;
        return {
          ...current,
          [selected]: {
            x: Math.min(photo.width, Math.max(0, point.x + delta.x)),
            y: Math.min(photo.height, Math.max(0, point.y + delta.y)),
          },
        };
      });
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [photo, selected]);

  useEffect(() => {
    if (!photo || !payload.ready || !payload.reason || resultRecorded.current) return;
    resultRecorded.current = true;
    reportCalculatorStep("task_complete", payload.reason);
  }, [photo, payload.ready, payload.reason]);

  useEffect(() => {
    return () => {
      const current = photoRef.current;
      if (current?.url.startsWith("blob:")) URL.revokeObjectURL(current.url);
    };
  }, []);

  function commitPhoto(next: PhotoState | null) {
    const previous = photoRef.current;
    if (previous?.url.startsWith("blob:")) URL.revokeObjectURL(previous.url);
    photoRef.current = next;
    setPhoto(next);
    setZoom("fit");
    setError(null);
    resultRecorded.current = false;
    if (next) reportCalculatorStep("task_start");
  }

  function ensureAge(action: () => void) {
    if (window.localStorage.getItem(AGE_STORAGE_KEY) === "yes") {
      action();
      return;
    }
    pending.current = action;
    setAgeOpen(true);
  }

  async function acceptFile(file: File, source: "upload" | "camera" = "upload") {
    setBusy(file.name.toLowerCase().endsWith(".heic") || file.name.toLowerCase().endsWith(".heif") ? "Decoding HEIC in this browser…" : "Reading photo…");
    setError(null);
    try {
      const decoded = await readPhotoFile(file);
      const url = URL.createObjectURL(decoded.blob);
      commitPhoto({
        url,
        width: decoded.width,
        height: decoded.height,
        hadAlpha: decoded.hadAlpha,
        name: file.name,
        kind: "upload",
      });
      setLandmarks({});
      setSkipped([]);
      setSelected(placementLandmarks[0]?.id ?? null);
      setMouthOpen(false);
      track({ name: "photo_added", source });
    } catch (caught) {
      setError(caught instanceof PhotoReadError ? caught.message : "That image could not be read.");
    } finally {
      setBusy(null);
    }
  }

  function openSample() {
    ensureAge(() => {
      commitPhoto({
        url: sample.src,
        width: sample.width,
        height: sample.height,
        hadAlpha: true,
        name: "sample-face.png",
        kind: "sample",
      });
      setLandmarks(sample.landmarks);
      setSkipped([]);
      setSelected(null);
      setMouthOpen(false);
      setShowGrid(true);
      track({ name: "photo_added", source: "sample" });
    });
  }

  function pointerToImage(event: PointerEvent<SVGSVGElement>) {
    if (!photo) return { x: 0, y: 0 };
    const rect = event.currentTarget.getBoundingClientRect();
    return {
      x: Math.min(photo.width, Math.max(0, ((event.clientX - rect.left) / rect.width) * photo.width)),
      y: Math.min(photo.height, Math.max(0, ((event.clientY - rect.top) / rect.height) * photo.height)),
    };
  }

  async function exportPng(kind: "preview" | "hd") {
    if (!photo) return;
    const { renderMeasurementPng, downloadBlob } = await import("@/lib/export-png");
    const blob = await renderMeasurementPng(photo.url, {
      landmarks,
      windowId,
      showGrid,
      watermark: kind === "preview",
      maxEdge: kind === "preview" ? 1600 : null,
    });
    downloadBlob(blob, kind === "preview" ? "phiratio-preview.png" : "phiratio-hd.png");
    track({ name: kind === "preview" ? "export_preview" : "export_hd" });
    reportCalculatorStep("export");
  }

  async function exportPdf() {
    if (!photo) return;
    const { buildReportPdf } = await import("@/lib/export-pdf");
    const { downloadBlob } = await import("@/lib/export-png");
    const blob = await buildReportPdf({
      windowId,
      rows: measureAll(landmarks, windowId, mouthOpen),
      mouthOpen,
    });
    downloadBlob(blob, "phiratio-report.pdf");
    track({ name: "export_pdf" });
    reportCalculatorStep("export");
  }

  async function captureCamera() {
    const video = videoRef.current;
    if (!video || !video.videoWidth) {
      setCameraError("The camera has not produced a frame yet.");
      return;
    }
    const canvas = document.createElement("canvas");
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    canvas.getContext("2d")?.drawImage(video, 0, 0);
    const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, "image/jpeg", 0.92));
    if (!blob) {
      setCameraError("The camera frame could not be saved.");
      return;
    }
    setCameraOpen(false);
    await acceptFile(new File([blob], "camera.jpg", { type: "image/jpeg" }), "camera");
  }

  const nextLandmark = placementLandmarks.find((landmark) => !landmarks[landmark.id] && !skipped.includes(landmark.id));
  const placementFinished = placementLandmarks.every((landmark) => Boolean(landmarks[landmark.id]) || skipped.includes(landmark.id));
  const scale = zoom === "fit" ? fitScale : zoom;
  const lines = showGrid ? referenceGrid(landmarks, windowId) : [];
  const gridReady = referenceGrid(landmarks, windowId).length > 0;

  function contentFor(key: EmbedSectionKey): ReactNode {
    const extra = renderSlot(sections?.[key], payload);
    switch (key) {
      case "upload-landmarks":
      case "upload-eye-line":
        return (
          <>
            <div className="order-2 relative z-0 mt-4 min-w-0">
            {mode === "symmetry" ? (
              <p className="leading-7 text-ink">
                Upload a photo for this face symmetry test, then confirm the landmarks on the photo.
              </p>
            ) : mode === "shape" ? (
              <p className="leading-7 text-ink">
                Upload one straight-on, eye-level photo for this face shape guide, then place the landmarks the tool
                already asks for. The four widths read off those same points.
              </p>
            ) : (
              <p className="leading-7 text-ink">
                Upload a photo for this facial thirds test and level the eye line before the thirds are measured.
              </p>
            )}
            {extra}
            <p className="mt-4 flex items-start gap-2 rounded-xl bg-[#e9e3d6] px-4 py-3 text-sm leading-6 text-ink">
              <Info className="mt-0.5 shrink-0" aria-hidden="true" size={18} />
              {PHOTO_TIP}
            </p>
            </div>
            {photo ? (
              <div className="measure-tool-input order-1 relative z-[1] min-w-0 max-w-full overflow-hidden rounded-2xl border border-line bg-white" data-measure-tool="true">
                <div className="flex min-w-0 max-w-full flex-wrap items-center gap-2 border-b border-line px-3 py-2 text-sm min-[960px]:gap-3 min-[960px]:py-3">
                  <span className="font-semibold tracking-[0.14em] text-muted">VIEW</span>
                  <button type="button" aria-label="Zoom out" className="rounded p-1 hover:bg-[#f3f0e8]" onClick={() => setZoom(Math.max(0.1, (zoom === "fit" ? fitScale : zoom) / 1.25))}>
                    <Minus size={16} />
                  </button>
                  <button type="button" className="min-w-14 tabular-nums" onClick={() => setZoom(1)} aria-label="Zoom to 100 percent">
                    {Math.round(scale * 100)}%
                  </button>
                  <button type="button" aria-label="Zoom in" className="rounded p-1 hover:bg-[#f3f0e8]" onClick={() => setZoom(Math.min(4, (zoom === "fit" ? fitScale : zoom) * 1.25))}>
                    <Plus size={16} />
                  </button>
                  <button type="button" aria-label="Fit the photo" className="rounded p-1 hover:bg-[#f3f0e8]" onClick={() => setZoom("fit")}>
                    <Maximize2 size={16} />
                  </button>
                  <button
                    type="button"
                    aria-pressed={showGrid}
                    className={`inline-flex items-center gap-2 rounded-md px-2 py-1 font-semibold tracking-[0.08em] ${showGrid ? "bg-[#f3e6c4] text-ink" : "text-muted"}`}
                    onClick={() => setShowGrid((value) => !value)}
                  >
                    <Grid3x3 size={16} aria-hidden="true" />
                    SHOW REFERENCE GRID
                  </button>
                  <button type="button" className="ml-auto text-link underline underline-offset-4" onClick={() => commitPhoto(null)}>
                    Remove photo
                  </button>
                </div>
                <div className="grid min-w-0 grid-cols-1">
                  <div ref={stageRef} className="measure-stage relative h-[28rem] w-full min-w-0 overflow-auto bg-[#efeae0] min-[960px]:h-[40rem]" style={{ backgroundImage: "linear-gradient(to right, rgba(36,31,24,0.06) 1px, transparent 1px), linear-gradient(to bottom, rgba(36,31,24,0.06) 1px, transparent 1px)", backgroundSize: "32px 32px" }}>
                    <div className="relative" style={{ width: photo.width * scale, height: photo.height * scale }}>
                      {/* User and sample images are local blobs or same-origin artwork. */}
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={photo.url} alt={photo.kind === "sample" ? "Constructed reference diagram of a face" : "Photo being measured"} className="absolute inset-0 h-full w-full" draggable={false} />
                      <svg
                        viewBox={`0 0 ${photo.width} ${photo.height}`}
                        className="absolute inset-0 h-full w-full touch-none"
                        onPointerMove={(event) => {
                          if (!dragId.current) return;
                          const point = pointerToImage(event);
                          const id = dragId.current;
                          setLandmarks((current) => ({ ...current, [id]: point }));
                        }}
                        onPointerUp={() => {
                          dragId.current = null;
                        }}
                        onPointerDown={(event) => {
                          if ((event.target as SVGElement).dataset.point) return;
                          const id = selected && !landmarks[selected] ? selected : nextLandmark?.id;
                          if (!id) return;
                          const point = pointerToImage(event);
                          setLandmarks((current) => ({ ...current, [id]: point }));
                          setSelected(id);
                        }}
                      >
                        {lines.map((line, index) => (
                          <line key={index} x1={line.x1} y1={line.y1} x2={line.x2} y2={line.y2} stroke="#745812" strokeWidth={Math.max(1.5, photo.width / 500)} />
                        ))}
                        {placementLandmarks.map((landmark) => {
                          const point = landmarks[landmark.id];
                          if (!point) return null;
                          const active = selected === landmark.id;
                          return (
                            <circle
                              key={landmark.id}
                              data-point={landmark.id}
                              cx={point.x}
                              cy={point.y}
                              r={active ? photo.width / 90 : photo.width / 120}
                              fill="#fffdf8"
                              stroke={active ? "#745812" : "#241f18"}
                              strokeWidth={photo.width / 400}
                              role="button"
                              aria-label={landmark.label}
                              onPointerDown={(event) => {
                                event.stopPropagation();
                                dragId.current = landmark.id;
                                setSelected(landmark.id);
                                (event.currentTarget as SVGCircleElement).setPointerCapture(event.pointerId);
                              }}
                            />
                          );
                        })}
                      </svg>
                    </div>
                  </div>
                  <div className="min-w-0 border-t border-line p-4 min-[960px]:p-5">
                    {nextLandmark ? (
                      <p className="mb-4 text-sm leading-6 text-ink">
                        Click the photo to place: <span className="font-semibold">{nextLandmark.label}</span>. {nextLandmark.hint}
                        {!nextLandmark.required ? (
                          <button type="button" className="ml-2 text-link underline underline-offset-4" onClick={() => setSkipped((current) => [...current, nextLandmark.id])}>
                            Skip
                          </button>
                        ) : null}
                      </p>
                    ) : (
                      <p className="mb-4 text-sm leading-6 text-muted">
                        {placementFinished ? "Landmarks confirmed. " : ""}
                        Drag a point to adjust it. Arrow keys nudge the selected point.
                      </p>
                    )}
                    <label className="text-xs font-semibold tracking-[0.14em] text-muted" htmlFor="embed-measuring-window">
                      MEASURING WINDOW
                    </label>
                    <select
                      id="embed-measuring-window"
                      className="mt-2 h-12 w-full rounded-lg border border-[#c9c2b4] bg-white px-3 text-ink"
                      value={windowId}
                      onChange={(event) => setWindowId(event.target.value as WindowId)}
                    >
                      {measurements.windows.map((item) => (
                        <option key={item.id} value={item.id}>
                          {windowAboutLabel(item.id)}
                        </option>
                      ))}
                    </select>
                    <label className="mt-4 flex items-start gap-2 text-sm leading-6 text-ink">
                      <input type="checkbox" className="mt-1" checked={mouthOpen} onChange={(event) => setMouthOpen(event.target.checked)} />
                      Mouth is slightly open, or the person is laughing
                    </label>
                    {mode === "shape" ? (
                      <p className="mt-4">
                        <a href="#read-shape-here" className="text-link underline underline-offset-4">
                          Go to the shape read below
                        </a>
                      </p>
                    ) : (
                      <p className="mt-4">
                        <a href="#embed-export" className="text-link underline underline-offset-4">
                          Go to export
                        </a>
                      </p>
                    )}
                  </div>
                </div>
              </div>
            ) : (
              <div
                data-measure-tool="true"
                className={`measure-tool-input order-1 relative z-[1] mt-0 flex min-w-0 max-w-full flex-col items-stretch rounded-2xl border border-dashed px-3 py-4 text-center min-[960px]:px-5 min-[960px]:py-8 ${dragOver ? "border-gold bg-[#f7f1e2]" : "border-[#c9c2b4] bg-[#f7f4ee]"}`}
                onDragOver={(event) => {
                  event.preventDefault();
                  setDragOver(true);
                }}
                onDragLeave={() => setDragOver(false)}
                onDrop={(event) => {
                  event.preventDefault();
                  setDragOver(false);
                  const file = event.dataTransfer.files?.[0];
                  if (file) ensureAge(() => void acceptFile(file));
                }}
              >
                <Upload className="mx-auto text-muted" aria-hidden="true" />
                <p className="mt-3 text-lg font-semibold text-ink">Add a photo to start measuring.</p>
                <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-muted">
                  <span className="drop-lead-fine">{DROP_LEAD_FINE} </span>
                  <span className="drop-lead-touch">{DROP_LEAD_TOUCH} </span>
                  {DROP_FORMATS}
                </p>
                <div className="mt-6 grid gap-3">
                  <Button disabled={Boolean(busy)} onClick={() => ensureAge(() => inputRef.current?.click())}>
                    <Upload size={18} aria-hidden="true" /> Upload a photo to measure
                  </Button>
                  <div className="grid gap-3 min-[960px]:grid-cols-2">
                    <Button variant="outline" disabled={Boolean(busy)} onClick={() => ensureAge(() => { setCameraError(null); setCameraOpen(true); })}>
                      <Camera size={18} aria-hidden="true" /> Use your camera
                    </Button>
                    <Button variant="outline" disabled={Boolean(busy)} onClick={openSample}>
                      <ImageIcon size={18} aria-hidden="true" /> Try a sample photo
                    </Button>
                  </div>
                </div>
                <input
                  ref={inputRef}
                  data-testid="photo-input"
                  className="measure-file-input"
                  type="file"
                  accept="image/jpeg,image/png,image/webp,image/heic,image/heif,.heic,.heif,.jpg,.jpeg,.png,.webp"
                  aria-label="Upload a photo to measure"
                  onClick={(event) => {
                    if (window.localStorage.getItem(AGE_STORAGE_KEY) === "yes") return;
                    event.preventDefault();
                    ensureAge(() => inputRef.current?.click());
                  }}
                  onChange={(event) => {
                    const file = event.target.files?.[0];
                    event.target.value = "";
                    if (file) void acceptFile(file);
                  }}
                />
                {busy ? <p className="mt-4 text-sm text-ink">{busy}</p> : null}
                {error ? (
                  <p className="mt-4 text-sm text-[#6e3a2a]" role="alert">
                    {error}
                  </p>
                ) : null}
              </div>
            )}
            <div className="order-3 min-w-0">
            {photo?.kind === "sample" ? <p className="mt-3 text-sm text-muted">{ARTWORK_CAPTION}</p> : null}
            <p className="mt-4 text-sm leading-6 text-ink" role="status">
              {payload.eyeLineLevel
                ? `Eye line leveled. Roll removed: ${Math.abs(payload.rollDegrees ?? 0).toFixed(1)}°.`
                : "Place both inner eye corners to level the eye line."}
            </p>
            {!photo ? (
              <>
                <p className="mt-4 flex items-center gap-2 text-sm leading-6 text-muted">
                  <Lock size={16} aria-hidden="true" />
                  {PRIVACY_NOTE}
                </p>
                <p className="mt-3 text-sm text-ink">{AGE_NOTE}</p>
              </>
            ) : null}
            </div>
          </>
        );
      case "mirror-checks":
        return (
          <>
            <p className="leading-7 text-ink">A facial symmetry test compares photo-left with photo-right. These three checks are eye width, brow height, and mouth-corner height.</p>
            <p className="mt-3 text-sm leading-6 text-ink">{DESIGN_REFERENCE_SENTENCE}</p>
            {extra}
            <div className="mt-4">
              {payload.rows.map((row) => (
                <RowReadout key={row.id} row={row} />
              ))}
            </div>
          </>
        );
      case "turned-head":
        return (
          <>
            <p className="leading-7 text-ink">A symmetrical face test can show a difference when the head is turned. That is not the same as a real left-right difference.</p>
            <p className="mt-3 leading-7 text-ink">{YAW_TIP}</p>
            <p className="mt-3 leading-7 text-ink">Roll correction levels the eye line. It does not undo a head turned toward one side. If the head was turned, retake the photo square to the camera before reading a difference as a real one.</p>
            {extra}
          </>
        );
      case "pass-near-miss":
        return (
          <>
            <p className="leading-7 text-ink">{DESIGN_REFERENCE_SENTENCE} Pass, near, and miss only group distance from that reference. They are not a judgment of appearance.</p>
            <p className="mt-3 text-sm leading-6 text-muted">Pass is within 0.05 of the reference. Near is within 0.15. Anything farther is miss.</p>
            {extra}
            <p className="mt-4 text-lg font-semibold text-ink" data-closeness={payload.closeness}>
              {closenessWord(payload.closeness)}
            </p>
            <ul className="mt-3 space-y-2 text-sm leading-6 text-ink">
              {payload.rows.map((row) => (
                <li key={row.id}>
                  {row.name}: {closenessWord(gapLabel(row.status === "value" ? row.difference : null))}
                </li>
              ))}
            </ul>
          </>
        );
      case "upper-middle-lower":
        return (
          <>
            <p className="leading-7 text-ink">These facial thirds are the upper, middle, and lower shares on this photo, after the eye line is level. Upper runs from the window top to the brow line, middle from the brow line to the base of the nose, and lower from the base of the nose to the chin.</p>
            <p className="mt-3 text-sm leading-6 text-ink">{DESIGN_REFERENCE_SENTENCE}</p>
            {extra}
            {payload.thirds ? (
              <div className="mt-4">
                <ShareReadout label="Upper third" value={payload.thirds.upper} />
                <ShareReadout label="Middle third" value={payload.thirds.middle} />
                <ShareReadout label="Lower third" value={payload.thirds.lower} />
              </div>
            ) : (
              <p className="mt-4 text-sm leading-6 text-ink">Place the window top, both brows, the base of the nose, the chin, and both inner eye corners. The eye line has to be level before these thirds are measured.</p>
            )}
          </>
        );
      case "mid-face":
        return (
          <>
            <p className="leading-7 text-ink">The midface to lower face ratio compares the brow-to-nose segment with the nose-to-chin segment.</p>
            {extra}
            <div className="mt-4">
              {payload.rows.map((row) => (
                <RowReadout key={row.id} row={row} />
              ))}
            </div>
          </>
        );
      case "overlay":
        return (
          <>
            <p className="leading-7 text-ink">The thirds and fifths overlay draws equal thirds across the measuring window and fifths across the face width. {OVERLAY_NOTE}</p>
            {extra}
            <button
              type="button"
              aria-pressed={showGrid}
              className={`mt-4 inline-flex items-center gap-2 rounded-md px-2 py-1 text-sm font-semibold tracking-[0.08em] ${showGrid ? "bg-[#f3e6c4] text-ink" : "text-muted"}`}
              onClick={() => setShowGrid((value) => !value)}
            >
              <Grid3x3 size={16} aria-hidden="true" />
              {showGrid ? "Hide thirds and fifths overlay" : "Show thirds and fifths overlay"}
            </button>
            {gridReady ? null : (
              <p className="mt-3 text-sm leading-6 text-ink">The overlay appears once the window top, chin, and both cheeks are placed.</p>
            )}
            <div className="mt-4">
              {payload.fifths.map((row) => (
                <RowReadout key={row.id} row={row} />
              ))}
            </div>
          </>
        );
      case "four-widths": {
        const widthFrame = rollFrame(landmarks);
        const widthSource = widthFrame.ready ? widthFrame.corrected : landmarks;
        const top = widthSource[windowById(windowId).topLandmark] ?? null;
        const chin = widthSource[LM.menton] ?? null;
        const cheekLeft = widthSource[LM.zygionLeft] ?? null;
        const cheekRight = widthSource[LM.zygionRight] ?? null;
        const outerLeft = widthSource[LM.exocanthionLeft] ?? null;
        const outerRight = widthSource[LM.exocanthionRight] ?? null;
        const mouthLeft = widthSource[LM.cheilionLeft] ?? null;
        const mouthRight = widthSource[LM.cheilionRight] ?? null;
        const spanBetween = (a: Point | null, b: Point | null) => (a && b ? Math.hypot(b.x - a.x, b.y - a.y) : null);
        const verticalBetween = (a: Point | null, b: Point | null) => (a && b ? Math.abs(b.y - a.y) : null);
        const reads: { label: string; detail: string; value: number | null }[] = [
          {
            label: "Face length",
            detail: `Midline, from the placed ${
              windowById(windowId).topLandmark === LM.hairline ? "hairline" : "visible forehead top"
            } to the chin.`,
            value: verticalBetween(top, chin),
          },
          {
            label: "Cheek width",
            detail: "Photo-left cheek point to photo-right cheek point — the widest mid-face span.",
            value: spanBetween(cheekLeft, cheekRight),
          },
          {
            label: "Forehead width",
            detail: "Outer eye corner to outer eye corner — the upper-face span this landmark set places.",
            value: spanBetween(outerLeft, outerRight),
          },
          {
            label: "Jaw width",
            detail:
              "Corner to corner across the jaw. The set places no jaw-corner point, so read the corners beside the placed mouth corners and chin; the number shown is the mouth-corner span on the same set.",
            value: spanBetween(mouthLeft, mouthRight),
          },
        ];
        return (
          <>
            <p className="leading-7 text-ink">
              Four readings, straight off the landmarks already placed. Compare them with each other — which span is
              largest, and is the back corner of the jaw an angle or a curve — then match the shape in the sections
              below. Nothing here turns the photo into a score.
            </p>
            {extra}
            <ul className="mt-4" data-four-widths="true">
              {reads.map((read) => (
                <li key={read.label} className="border-b border-line py-4" data-width={read.label}>
                  <div className="flex items-baseline justify-between gap-3">
                    <h3 className="font-sans text-[15px] font-semibold text-ink">{read.label}</h3>
                    <span className="font-semibold tabular-nums text-ink">
                      {read.value === null ? "Place the two points" : `${Math.round(read.value)} px`}
                    </span>
                  </div>
                  <p className="mt-1 text-sm leading-6 text-muted">{read.detail}</p>
                </li>
              ))}
            </ul>
            <h3 className="mt-8 text-xl text-ink">The ratio row that already carries length and cheek width</h3>
            <div className="mt-2">
              {payload.rows.map((row) => (
                <RowReadout key={row.id} row={row} />
              ))}
            </div>
            <p className="mt-4 text-sm leading-6 text-muted">
              The spans stay in this browser and are only for the shape read on this page.
            </p>
          </>
        );
      }
      case "export":
        return (
          <>
            <p className="leading-7 text-ink">Save the record from this page. The preview stays in the browser. Paying is offered here, before any visit to the plans.</p>
            {extra}
            <div className="mt-4">
              <EmbedExportGate
                licensed={Boolean(license)}
                canExport={Boolean(photo) && !busy}
                hadAlpha={Boolean(photo?.hadAlpha)}
                onPreview={() => void exportPng("preview")}
                onHd={() => void exportPng("hd")}
                onPdf={() => void exportPdf()}
              />
            </div>
          </>
        );
      default: {
        const unreachable: never = key;
        return unreachable;
      }
    }
  }

  return (
    <>
      <div
        id="measure-embed"
        data-testid="embed-measure"
        data-embed-mode={mode}
        data-embed-ready={payload.ready ? "yes" : "no"}
        data-embed-reason={payload.reason ?? ""}
        data-embed-closeness={payload.closeness}
        className="relative mx-auto w-full min-w-0 max-w-[1120px]"
      >
        {title ? <div className="mb-6">{title}</div> : null}
        <p className="sr-only" aria-live="polite">
          {payload.ready ? `Measurement ready. ${closenessWord(payload.closeness)}.` : "Measurement not ready yet."}
        </p>
        {plan.map((section, index) => (
          <section
            key={section.key}
            id={`embed-${section.key}`}
            data-embed-section={section.key}
            data-section-title={section.title}
            data-measure-results={index === 0 ? undefined : "true"}
            className={index === 0 ? "min-w-0 max-w-full" : "measure-answer mt-10 min-w-0 max-w-full"}
          >
            <h2 className="text-2xl text-ink">{section.title}</h2>
            <div className="mt-4 flex min-w-0 max-w-full flex-col">{contentFor(section.key)}</div>
          </section>
        ))}
      </div>

      <Dialog open={ageOpen} onOpenChange={(open) => { if (!open) { setAgeOpen(false); pending.current = null; } }}>
        <DialogContent>
          <DialogTitle className="text-3xl text-ink">This tool is for people 18 or older</DialogTitle>
          <DialogDescription className="mt-3 leading-7 text-muted">
            PhiRatio measures a photo only after you confirm that you are 18 or older.
          </DialogDescription>
          <div className="mt-6 grid gap-3">
            <Button
              onClick={() => {
                window.localStorage.setItem(AGE_STORAGE_KEY, "yes");
                setAgeOpen(false);
                const action = pending.current;
                pending.current = null;
                action?.();
              }}
            >
              I am 18 or older
            </Button>
            <Button
              variant="outline"
              onClick={() => {
                pending.current = null;
                setAgeOpen(false);
              }}
            >
              Go back
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      <Dialog open={cameraOpen} onOpenChange={setCameraOpen}>
        <DialogContent>
          <DialogTitle className="text-3xl text-ink">Use your camera</DialogTitle>
          <DialogDescription className="mt-3 leading-7 text-muted">
            The picture stays in this browser. Nothing is sent to a server.
          </DialogDescription>
          <video ref={videoRef} autoPlay playsInline muted className="mt-4 aspect-[4/3] w-full rounded-lg bg-[#241f18]" />
          {cameraError ? <p className="mt-3 text-sm text-[#6e3a2a]">{cameraError}</p> : null}
          <div className="mt-4 grid gap-3">
            <Button onClick={() => void captureCamera()}>Capture photo</Button>
            <Button variant="outline" onClick={() => setCameraOpen(false)}>
              Go back
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}
