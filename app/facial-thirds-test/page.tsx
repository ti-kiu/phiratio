import Link from "next/link";
import { EmbedMeasure } from "@/components/measure/EmbedMeasure";
import sampleFace from "@/data/sample-face.json";
import { measureAll, rollFrame, type LandmarkMap } from "@/lib/geometry";
import { pageMeta, siteUrl } from "@/lib/seo";
import {
  DEFAULT_WINDOW_ID,
  formatCatalogReference,
  formatReference,
  formatValue,
  PHI,
  referenceFor,
  rowById,
  windowAboutLabel,
  windowById,
} from "@/lib/measurements";

const PHI_TEXT = formatReference(PHI);
const midFaceValue = rowById("mid-face-over-lower-face")?.references.independent?.value;
const MID_FACE_GUIDE = midFaceValue === 1 ? "1.0" : midFaceValue != null ? formatReference(midFaceValue) : "1.0";
const chinClassic = rowById("chin-length-over-nose-to-mouth")?.classicThirdsComparison;
const CLASSIC_THIRDS_SPLIT = chinClassic != null ? String(chinClassic) : "2";

// strat-2026-12-18-cef7b3ce — content record only, not a tracking event.
const STRATEGY_RECORD = "strat-2026-12-18-cef7b3ce";

const PASS_GAP = 0.05;
const NEAR_GAP = 0.15;
const EQUAL_THIRD = 1 / 3;
const SAMPLE_BROW_LEFT = "brow-peak-photo-left";
const SAMPLE_BROW_RIGHT = "brow-peak-photo-right";
const SAMPLE_SUBNASALE = "subnasale";
const SAMPLE_MENTON = "menton";
const SAMPLE_EYE_LEFT = "endocanthion-photo-left";
const SAMPLE_EYE_RIGHT = "endocanthion-photo-right";

type Band = "pass" | "near" | "miss";

type SampleReading = {
  name: string;
  value: number;
  reference: number;
  referenceLabel: string;
  difference: number;
  band: Band;
};

type SamplePreset = {
  windowLabel: string;
  topLandmark: string;
  rollDegrees: number;
  upperPx: number;
  middlePx: number;
  lowerPx: number;
  totalPx: number;
  browY: number;
  topY: number;
  subnasaleY: number;
  mentonY: number;
  points: { id: string; x: number; y: number }[];
  readings: SampleReading[];
};

function bandFor(difference: number): Band {
  const gap = Math.abs(difference);
  if (gap <= PASS_GAP) return "pass";
  if (gap <= NEAR_GAP) return "near";
  return "miss";
}

function precise(value: number): string {
  return String(Math.round(value * 1000000) / 1000000);
}

function samplePreset(): SamplePreset | null {
  const landmarks = sampleFace.landmarks as LandmarkMap;
  const windowId = DEFAULT_WINDOW_ID;
  const frame = rollFrame(landmarks);
  const source = frame.ready ? frame.corrected : landmarks;
  const topLandmark = windowById(windowId).topLandmark;
  const top = source[topLandmark];
  const browLeft = source[SAMPLE_BROW_LEFT];
  const browRight = source[SAMPLE_BROW_RIGHT];
  const subnasale = source[SAMPLE_SUBNASALE];
  const menton = source[SAMPLE_MENTON];
  if (!top || !browLeft || !browRight || !subnasale || !menton) return null;

  const browY = (browLeft.y + browRight.y) / 2;
  const upperPx = Math.abs(browY - top.y);
  const middlePx = Math.abs(subnasale.y - browY);
  const lowerPx = Math.abs(menton.y - subnasale.y);
  const totalPx = upperPx + middlePx + lowerPx;
  if (!(totalPx > 0) || !(lowerPx > 0)) return null;

  const measured = measureAll(landmarks, windowId, false);
  const mid = measured.find((row) => row.id === "mid-face-over-lower-face");
  const midEntry = rowById("mid-face-over-lower-face");
  const midReference = mid?.reference ?? (midEntry ? referenceFor(midEntry, windowId).value : 1);
  const midValue = mid?.status === "value" && mid.value != null ? mid.value : middlePx / lowerPx;
  const midDifference = mid?.difference ?? midValue - midReference;
  const midLabel = midEntry ? formatCatalogReference(referenceFor(midEntry, windowId)) : formatValue(midReference);

  const share = (value: number, name: string): SampleReading => {
    const difference = value - EQUAL_THIRD;
    return {
      name,
      value,
      reference: EQUAL_THIRD,
      referenceLabel: formatValue(EQUAL_THIRD),
      difference,
      band: bandFor(difference),
    };
  };

  const seen = new Set<string>();
  const points = [topLandmark, SAMPLE_BROW_LEFT, SAMPLE_BROW_RIGHT, SAMPLE_EYE_LEFT, SAMPLE_EYE_RIGHT, SAMPLE_SUBNASALE, SAMPLE_MENTON].flatMap(
    (id) => {
      if (seen.has(id)) return [];
      seen.add(id);
      const point = landmarks[id];
      if (!point) return [];
      return [{ id, x: point.x, y: point.y }];
    },
  );

  return {
    windowLabel: windowAboutLabel(windowId),
    topLandmark,
    rollDegrees: frame.ready ? (frame.roll * 180) / Math.PI : 0,
    upperPx,
    middlePx,
    lowerPx,
    totalPx,
    browY,
    topY: top.y,
    subnasaleY: subnasale.y,
    mentonY: menton.y,
    points,
    readings: [
      share(upperPx / totalPx, "Upper third"),
      share(middlePx / totalPx, "Middle third"),
      share(lowerPx / totalPx, "Lower third"),
      {
        name: mid?.name ?? "Mid-face height / lower-face height",
        value: midValue,
        reference: midReference,
        referenceLabel: midLabel,
        difference: midDifference,
        band: bandFor(midDifference),
      },
    ],
  };
}

export const metadata = pageMeta({
  title: "Facial Thirds Test — Check Your Facial Thirds From a Photo",
  description:
    "Run a free facial thirds test on a still photo. See upper, middle, and lower thirds, the mid-face to lower-face check, and the in-browser overlay.",
  path: "/facial-thirds-test/",
});

const checks = [
  {
    name: "Mid-face height / lower-face height",
    ratio: "1.0",
    label: "Thirds guide",
    text: "Mid-face is brow line to the base of the nose (subnasale). Lower face is subnasale to the chin tip (menton). After the frame is leveled so the eye line is horizontal, the ratio compares those two bands. A value of 1.0 means they match in height.",
  },
  {
    name: "Thirds and fifths overlay",
    ratio: "grid",
    label: "Visual guide",
    text: "A drawing overlay that divides the selected face window into equal vertical thirds and horizontal fifths. It is not a golden-ratio row and has no φ or derived visible-window number of its own — it shows where the bands sit on the photo.",
  },
  {
    name: "Companion fifths checks",
    ratio: "fifths",
    label: "Fifths guide",
    text: "In the same Thirds and fifths group: inter-eye distance / eye width (1.0), face width / five-eye width (1.0), and outer-eye width / face width (exact 3/5). They describe width columns, not the vertical thirds.",
  },
];

const faqs = [
  {
    q: "What are facial thirds?",
    a: "Facial thirds split the face into three vertical bands: upper third (hairline or visible forehead to the brow), middle third (brow to the base of the nose), and lower third (base of the nose to the chin). In drawing guides those bands are often treated as roughly equal.",
  },
  {
    q: "What does this facial thirds test measure?",
    a: "On a straight-on still photo you upload, the calculator measures mid-face height over lower-face height against a thirds guide of 1.0, and can show the thirds-and-fifths overlay on the same landmarks. Work runs in your browser; the photo never leaves your device. This is a photo test, not a live camera feed.",
  },
  {
    q: "Does the tool also score the upper third by itself?",
    a: "There is no separate upper-third ratio row. The numeric thirds check is mid-face over lower-face. The upper band appears in the measuring window (hairline or visible forehead to chin) and in the thirds-and-fifths overlay that draws three equal height bands across that window.",
  },
  {
    q: "Is facial thirds the same as the golden ratio?",
    a: `No. The thirds guide uses ${MID_FACE_GUIDE} for equal mid-face and lower-face bands. Golden-ratio rows use ${PHI_TEXT} (or a derived visible-window reference). One related lower-face split — chin length / nose-to-mouth — is labeled a golden ratio reference of ${PHI_TEXT}; a classic thirds-style split of those same two segments is about ${CLASSIC_THIRDS_SPLIT}, and that is a different construction, not a fault in the face.`,
  },
  {
    q: "How do I run the facial thirds test for free?",
    a: "Open the golden ratio face calculator on this site, upload a straight-on still photo, place the landmarks, then read the Mid-face height / lower-face height row and toggle the thirds-and-fifths overlay. No signup. The photo stays on your device.",
  },
];

const jsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "WebPage",
      name: "Facial Thirds Test — Check Your Facial Thirds From a Photo",
      description:
        "Run a free facial thirds test on a still photo. See upper, middle, and lower thirds, the mid-face to lower-face check, and the in-browser overlay.",
      url: `${siteUrl}/facial-thirds-test/`,
      publisher: { "@type": "Organization", name: "PhiRatio", url: siteUrl },
    },
    {
      "@type": "FAQPage",
      mainEntity: faqs.map((f) => ({
        "@type": "Question",
        name: f.q,
        acceptedAnswer: { "@type": "Answer", text: f.a },
      })),
    },
  ],
};

export default function FacialThirdsTestPage() {
  const preset = samplePreset();
  return (
    <main
      className="facial-thirds-page mx-auto max-w-[1120px] px-4 pt-4 pb-12 min-[900px]:px-12 min-[900px]:py-12"
      data-record={STRATEGY_RECORD}
    >
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <section className="max-w-3xl">
        <h1 className="text-[clamp(2.6rem,5vw,3.8rem)] leading-none text-ink">Facial Thirds Test</h1>
        <p className="mt-3 text-sm leading-6 text-ink">
          Upload a photo in this page&rsquo;s tool to read the upper, middle, and lower facial thirds and the midface to
          lower face ratio, with no score.
        </p>
      </section>

      <style>{`
        /* Keep this page's photo input inside the first viewport at 320x568 and on desktop. */
        .facial-thirds-tool #measure-embed {
          position: relative;
          padding-top: 4.75rem;
          overflow: visible;
        }
        .facial-thirds-tool input[type="file"] {
          position: absolute !important;
          top: 0.7rem;
          left: 0;
          z-index: 2;
          display: block !important;
          box-sizing: border-box;
          width: 100% !important;
          max-width: min(100%, 40rem);
          height: auto !important;
          min-width: 0 !important;
          min-height: 3.25rem !important;
          margin: 0 !important;
          padding: 0.45rem 0.6rem !important;
          overflow: visible !important;
          clip: auto !important;
          clip-path: none !important;
          -webkit-clip-path: none !important;
          white-space: normal !important;
          border: 1px solid #c9c2b4 !important;
          border-radius: 0.5rem;
          background: #fffdf8 !important;
          color: #241f18;
          font-size: 1rem;
          line-height: 1.25rem;
          visibility: visible !important;
          opacity: 1 !important;
        }
        .facial-thirds-tool input[type="file"]::file-selector-button {
          margin-right: 0.75rem;
          border: 0;
          border-radius: 0.5rem;
          background: #241f18;
          color: #fffdf8;
          font: inherit;
          font-size: 0.875rem;
          font-weight: 600;
          line-height: 1.25rem;
          padding: 0.35rem 0.8rem;
          cursor: pointer;
        }
        @media (max-width: 480px) and (max-height: 700px) {
          .facial-thirds-page {
            padding-top: 0.35rem;
          }
          .facial-thirds-page > section:first-of-type h1 {
            font-size: 1.35rem;
            line-height: 1.15;
          }
          .facial-thirds-page > section:first-of-type > p {
            margin-top: 0.3rem;
            font-size: 0.8125rem;
            line-height: 1.3;
          }
          .facial-thirds-tool {
            margin-top: 0.35rem;
          }
          .facial-thirds-tool #measure-embed {
            padding-top: 3.5rem;
          }
          .facial-thirds-tool input[type="file"] {
            top: 0.35rem;
            min-height: 2.75rem !important;
            padding: 0.3rem 0.45rem !important;
          }
          .facial-thirds-tool [data-embed-section="upload-eye-line"] h2 {
            font-size: 1.05rem;
            line-height: 1.2;
          }
          .facial-thirds-tool [data-embed-section="upload-eye-line"] > div {
            display: flex;
            flex-direction: column;
          }
          .facial-thirds-tool [data-embed-section="upload-eye-line"] .rounded-2xl {
            order: -1;
            flex-shrink: 0;
            margin-top: 0.25rem;
            padding: 0.45rem 0.55rem;
          }
          .facial-thirds-tool [data-embed-section="upload-eye-line"] .rounded-2xl > svg {
            display: none;
          }
          .facial-thirds-tool [data-embed-section="upload-eye-line"] .mt-6 {
            margin-top: 0.4rem;
          }
          .facial-thirds-tool [data-embed-section="upload-eye-line"] .mt-3 {
            margin-top: 0.25rem;
          }
          .facial-thirds-tool [data-embed-section="upload-eye-line"] .mt-2 {
            margin-top: 0.15rem;
          }
          .facial-thirds-tool [data-embed-section="upload-eye-line"] p {
            font-size: 0.8125rem;
            line-height: 1.3;
          }
          .facial-thirds-tool [data-embed-section="upload-eye-line"] button {
            height: 2.25rem;
            min-height: 0;
            padding-top: 0.15rem;
            padding-bottom: 0.15rem;
          }
        }
      `}</style>
      <div className="facial-thirds-tool mt-3 min-[900px]:mt-4">
        <EmbedMeasure mode="thirds" />
      </div>

      <section className="mt-16 max-w-3xl" id="sample-preset-readings">
        <h2 className="text-3xl text-ink">Sample preset: the four readings</h2>
        {preset ? (
          <>
            <p className="mt-3 leading-7 text-muted">
              On this facial thirds test, the sample preset is the still the tool loads ({sampleFace.src}) with its
              landmarks, on the default measuring window ({preset.windowLabel}). The four readings are the upper, middle,
              and lower facial thirds plus the midface to lower face ratio. Each is labeled pass, near, or miss. There is
              no score.
            </p>
            <ul className="mt-6 divide-y divide-line border-y border-line">
              {preset.readings.map((reading) => (
                <li key={reading.name} className="py-4 flex gap-5 items-baseline">
                  <span className="shrink-0 w-16 text-sm font-semibold text-ink">{reading.band}</span>
                  <div>
                    <h3 className="font-semibold text-ink">{reading.name}</h3>
                    <p className="mt-1 text-sm leading-6 text-muted">
                      {precise(reading.value)} against reference {precise(reading.reference)} ({reading.referenceLabel} in
                      the tool).
                    </p>
                  </div>
                </li>
              ))}
            </ul>
          </>
        ) : (
          <p className="mt-3 leading-7 text-muted">
            The sample preset could not be measured from its landmarks. There is no score.
          </p>
        )}
      </section>

      <section className="mt-16 max-w-3xl" id="recompute-sample-preset">
        <h2 className="text-3xl text-ink">How to recompute them</h2>
        {preset ? (
          <>
            <p className="mt-3 leading-7 text-muted">
              Repeat the same arithmetic the measurement helpers use on this sample preset. Shares use the leveled
              window. The midface to lower face ratio is middle pixels divided by lower pixels.
            </p>
            <ol className="mt-4 space-y-3 leading-7 text-ink list-decimal pl-5">
              <li>
                Start from the placed sample landmarks:{" "}{preset.points.map((point) => `${point.id} (${precise(point.x)}, ${precise(point.y)})`).join("; ")}.
              </li>
              <li>
                Level the eye line on the two inner eye corners, the same roll correction the helper uses. Roll is{" "}
                {precise(preset.rollDegrees)}°.{" "}
                {Math.abs(preset.rollDegrees) < 0.001
                  ? "The eye line is already level, so corrected y matches the placed y."
                  : "Use the corrected y values, not the placed y, once the eye line is level."}{" "}
                Window top ({preset.topLandmark}) y = {precise(preset.topY)}. Brow line y = ({SAMPLE_BROW_LEFT} y +{" "}
                {SAMPLE_BROW_RIGHT} y) / 2 = {precise(preset.browY)}. Subnasale y = {precise(preset.subnasaleY)}. Menton y
                = {precise(preset.mentonY)}.
              </li>
              <li>
                Upper pixels = |{precise(preset.browY)} minus {precise(preset.topY)}| = {precise(preset.upperPx)}. Middle
                pixels = |{precise(preset.subnasaleY)} minus {precise(preset.browY)}| = {precise(preset.middlePx)}. Lower
                pixels = |{precise(preset.mentonY)} minus {precise(preset.subnasaleY)}| = {precise(preset.lowerPx)}. Sum ={" "}
                {precise(preset.totalPx)}.
              </li>
              <li>
                Upper share = {precise(preset.upperPx)} / {precise(preset.totalPx)} = {precise(preset.readings[0].value)}.
                Middle share = {precise(preset.middlePx)} / {precise(preset.totalPx)} = {precise(preset.readings[1].value)}.
                Lower share = {precise(preset.lowerPx)} / {precise(preset.totalPx)} = {precise(preset.readings[2].value)}.
                Each reference is 1/3 ({precise(EQUAL_THIRD)}).
              </li>
              <li>
                Midface to lower face ratio = {precise(preset.middlePx)} / {precise(preset.lowerPx)} ={" "}
                {precise(preset.readings[3].value)}. Its reference is {precise(preset.readings[3].reference)} ({" "}
                {preset.readings[3].referenceLabel} in the tool), the catalog value for mid-face height / lower-face
                height. Difference = value minus reference.
              </li>
            </ol>
          </>
        ) : (
          <p className="mt-3 leading-7 text-muted">
            Level the eye line, divide each third by the sum of the three bands, and divide mid-face pixels by lower-face
            pixels. There is no score.
          </p>
        )}
      </section>

      <section className="mt-16 max-w-3xl" id="pass-near-miss">
        <h2 className="text-3xl text-ink">Pass, near, or miss, not a score</h2>
        <p className="mt-3 leading-7 text-muted">
          Pass is within 0.05 of the reference. Near is within 0.15. Anything farther is miss. The label uses the
          unrounded difference. Pass, near, and miss are not a score, a rank, or a verdict on the face.
        </p>
        {preset ? (
          <ul className="mt-4 space-y-2 leading-7 text-ink list-disc pl-5">
            {preset.readings.map((reading) => (
              <li key={reading.name}>
                {reading.name}: {reading.band}. Difference {precise(reading.difference)} (value {precise(reading.value)}{" "}
                minus reference {precise(reading.reference)}).
              </li>
            ))}
          </ul>
        ) : null}
        <p className="mt-4 leading-7 text-muted">There is no combined score.</p>
      </section>

      <section className="mt-16 max-w-3xl" id="same-preset-tool">
        <h2 className="text-3xl text-ink">Same preset, back to the tool</h2>
        <p className="mt-3 leading-7 text-muted">
          The readings above are that same sample preset. Go back to this page&rsquo;s tool and choose Try a sample photo.
          It loads {sampleFace.src} and the same landmarks, on the same default window, so you can read the upper,
          middle, and lower thirds and the midface to lower face ratio again. No score.
        </p>
        <Link
          className="mt-6 inline-flex items-center justify-center bg-ink px-7 py-3.5 rounded-lg font-semibold text-paper hover:opacity-90 transition"
          href="#measure-embed"
        >
          Same preset, back to the tool &rarr;
        </Link>
      </section>

      <section className="mt-16 max-w-3xl">
        <p className="text-lg leading-8 text-ink">
          Facial thirds divide a face into upper, middle, and lower bands — hairline or visible forehead to brow, brow to
          the base of the nose, and nose base to chin. This test checks those bands on a still photo you upload and
          compares mid-face height to lower-face height — the midface to lower face ratio — against a thirds guide of 1.0.
        </p>
        <p className="mt-4 leading-7 text-muted">
          The work happens in your browser. The photo never leaves your device, and there is no signup. This is a photo
          test, not a live camera feed — you place landmarks on one straight-on still, then read the ratios and overlay.
        </p>
        <Link
          className="mt-8 inline-flex items-center justify-center bg-ink px-7 py-3.5 rounded-lg font-semibold text-paper hover:opacity-90 transition"
          href="#measure-embed"
        >
          Run the free facial thirds test &rarr;
        </Link>
        <p className="mt-3 text-sm text-muted">
          Upload a still photo in the calculator, place the landmarks, and the ratios are computed in your browser.
        </p>
      </section>

      {/* Diagram: three vertical thirds on a constructed face outline */}
      <section className="mt-14" aria-hidden="false">
        <div className="checker rounded-2xl border border-line p-4 max-w-xl mx-auto">
          <svg
            viewBox="0 0 420 520"
            className="w-full h-auto"
            role="img"
            aria-label="Diagram of facial thirds: upper third from hairline to brow, middle third from brow to nose base, lower third from nose base to chin"
          >
            <title>Facial thirds across the face height</title>
            <ellipse cx="210" cy="270" rx="150" ry="215" fill="none" stroke="#745812" strokeWidth="2.5" />
            {/* thirds lines */}
            <path d="M70 128 H350" stroke="#745812" strokeWidth="1.5" strokeDasharray="6 6" opacity="0.7" />
            <path d="M70 270 H350" stroke="#745812" strokeWidth="1.5" strokeDasharray="6 6" opacity="0.7" />
            <path d="M70 412 H350" stroke="#745812" strokeWidth="1.5" strokeDasharray="6 6" opacity="0.7" />
            {/* brows */}
            <path
              d="M108 188 C135 175 165 174 186 182 M234 182 C255 174 285 175 312 188"
              fill="none"
              stroke="#1f2937"
              strokeWidth="2.5"
              strokeLinecap="round"
            />
            {/* eyes */}
            <path d="M115 220 h65 M240 220 h65" stroke="#1f2937" strokeWidth="3" strokeLinecap="round" />
            {/* nose + mouth */}
            <path d="M210 232 v58" stroke="#1f2937" strokeWidth="2" strokeLinecap="round" />
            <path d="M192 290 H228" stroke="#1f2937" strokeWidth="1.5" strokeLinecap="round" />
            <path d="M168 342 Q210 366 252 342" fill="none" stroke="#1f2937" strokeWidth="3" strokeLinecap="round" />
            {/* labels */}
            <text x="40" y="100" textAnchor="start" fontSize="13" fill="#745812" fontFamily="inherit">
              1 · upper third
            </text>
            <text x="40" y="210" textAnchor="start" fontSize="13" fill="#745812" fontFamily="inherit">
              2 · middle third
            </text>
            <text x="40" y="350" textAnchor="start" fontSize="13" fill="#745812" fontFamily="inherit">
              3 · lower third
            </text>
            <text x="210" y="500" textAnchor="middle" fontSize="12" fill="#1f2937" fontFamily="inherit">
              mid-face ÷ lower-face → 1.0 guide
            </text>
          </svg>
        </div>
        <p className="mt-2 text-xs text-muted text-center max-w-xl mx-auto">
          Constructed reference diagram (not a photograph). Source: original PhiRatio artwork.
        </p>
      </section>

      <section className="mt-16">
        <h2 className="text-3xl text-ink">What facial thirds are</h2>
        <p className="mt-3 max-w-3xl leading-7 text-muted">
          Classic facial thirds are three stacked bands of roughly equal height. The upper third runs from the hairline
          (or the visible forehead top in a photo) down to the brow line. The middle third runs from the brow line to
          the base of the nose. The lower third runs from the nose base to the chin tip. Drawing grids often treat
          those three bands as equal; real faces usually sit close to that idea without matching it exactly.
        </p>
        <p className="mt-4 max-w-3xl leading-7 text-muted">
          Use a straight-on still at eye level. A turned or tilted head shortens one band and stretches another, so the
          ratio can look off even when the face itself is balanced.
        </p>
      </section>

      <section className="mt-16">
        <h2 className="text-3xl text-ink">How this facial thirds test measures a photo</h2>
        <p className="mt-3 max-w-2xl leading-7 text-muted">
          The calculator does not invent a beauty score. It computes the locked mid-face / lower-face ratio, offers the
          thirds-and-fifths overlay, and keeps related fifths checks in the same results table.
        </p>
        <ul className="mt-6 divide-y divide-line border-y border-line">
          {checks.map((c) => (
            <li key={c.name} className="py-4 flex gap-5 items-baseline">
              <span className="tabular-nums text-2xl text-ink font-semibold shrink-0 w-20">{c.ratio}</span>
              <div>
                <h3 className="font-semibold text-ink">{c.name}</h3>
                <p className="mt-0.5 text-xs uppercase tracking-wider text-muted">{c.label}</p>
                <p className="mt-1 text-sm leading-6 text-muted">{c.text}</p>
              </div>
            </li>
          ))}
        </ul>
        <p className="mt-4 text-sm text-muted">
          These values are this site&rsquo;s design references, not a standard of appearance.
        </p>
      </section>

      <section className="mt-16 max-w-3xl">
        <h2 className="text-3xl text-ink">How to run the test</h2>
        <ol className="mt-4 space-y-3 leading-7 text-ink list-decimal pl-5">
          <li>Open the free calculator on the homepage and upload a straight-on still photo (not a live camera feed).</li>
          <li>Confirm the landmarks: hairline or visible forehead, brows, eye corners, nose base, mouth, and chin.</li>
          <li>Read Mid-face height / lower-face height in the Thirds and fifths group — the thirds guide is 1.0.</li>
          <li>Toggle the thirds-and-fifths overlay to see the equal-height bands drawn on the photo.</li>
        </ol>
        <p className="mt-4 leading-7 text-muted">
          Prefer a neutral expression and a level camera. If you only need transparent grids for another editor, the{" "}
          <Link href="/templates/" className="text-link underline underline-offset-4">
            free thirds-and-fifths templates
          </Link>{" "}
          are the same construction as a downloadable overlay.
        </p>
      </section>

      <section className="mt-16">
        <h2 className="text-3xl text-ink">Questions</h2>
        <dl className="mt-6 divide-y divide-line border-y border-line max-w-3xl">
          {faqs.map((f) => (
            <div key={f.q} className="py-4">
              <dt className="text-lg font-semibold text-ink">{f.q}</dt>
              <dd className="mt-2 leading-7 text-muted">{f.a}</dd>
            </div>
          ))}
        </dl>
      </section>

      <section className="mt-16 grid gap-4 sm:grid-cols-3">
        <Link className="block rounded-2xl border border-line p-5 hover:border-ink transition" href="/face-symmetry-test/">
          <h2 className="text-lg text-ink">Face symmetry test</h2>
          <p className="mt-2 text-sm leading-6 text-muted">The three left-right mirror checks that sit beside the thirds rows.</p>
        </Link>
        <Link className="block rounded-2xl border border-line p-5 hover:border-ink transition" href="/templates/">
          <h2 className="text-lg text-ink">Free face templates</h2>
          <p className="mt-2 text-sm leading-6 text-muted">Transparent PNG and SVG thirds-and-fifths grids to overlay in any editor.</p>
        </Link>
        <Link className="block rounded-2xl border border-line p-5 hover:border-ink transition" href="/">
          <h2 className="text-lg text-ink">Golden ratio calculator</h2>
          <p className="mt-2 text-sm leading-6 text-muted">11 ratio checks plus the thirds-and-fifths overlay, computed in your browser.</p>
        </Link>
      </section>

      <p className="mt-4 text-sm text-muted">
        Want the raw numbers first? The{" "}
        <Link href="/face-measurements/" className="text-link underline underline-offset-4">
          face measurements
        </Link>{" "}
        guide walks through face length and cheekbone width with a ruler or a photo.
      </p>
    </main>
  );
}
