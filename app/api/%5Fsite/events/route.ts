import { NextResponse } from "next/server";

const REFUSED_NAMES = new Set([
  "purchase",
  "refund",
  "checkout_started",
  "checkout_completed",
]);

const EVENT_NAME = /^[a-z][a-z0-9_]{1,39}$/;

// Prop keys that would carry a visitor identifier, a checkout reference or an
// address. The visit id belongs in the sid column, never in props.
const STRIPPED_PROPS = new Set([
  "sid",
  "attempt_id",
  "attemptid",
  "ref",
  "sfr",
  "email",
  "url",
  "uri",
  "href",
  "user_id",
  "userid",
  "visitor_id",
  "visitorid",
  "ip",
]);

type EventPayload = {
  name?: unknown;
  path?: unknown;
  props?: unknown;
  sid?: unknown;
  reason?: unknown;
  occurred_at?: unknown;
};

type StoredEvent = {
  id: string;
  name: string;
  path: string;
  props: string;
  occurred_at: string;
  sid: string;
};

type D1Statement = {
  bind: (...values: unknown[]) => D1Statement;
  run: () => Promise<unknown>;
};

type D1Database = {
  prepare: (sql: string) => D1Statement;
};

/**
 * Records site events, including tool steps task_start (calculator started),
 * task_complete (result ready) and export. Probe traffic is persisted with
 * props.probe=1, never rejected. Optional reason is stored on the row.
 */
export const recordedSiteEvents: StoredEvent[] = [];

function eventId(): string {
  const bytes = new Uint8Array(8);
  crypto.getRandomValues(bytes);
  let hex = "";
  for (const byte of bytes) hex += byte.toString(16).padStart(2, "0");
  return `evt_${hex}`;
}

function readReason(value: unknown): string | undefined {
  if (typeof value !== "string") return undefined;
  const reason = value.trim();
  if (!reason || reason.length > 200) return undefined;
  for (let i = 0; i < reason.length; i++) {
    if (reason.charCodeAt(i) < 32) return undefined;
  }
  return reason;
}

/**
 * True when a string prop is a short plain code. Rejects anything that reads
 * like a raw URL, a query string or fragment, an email address, or a bare
 * visit/attempt reference, so props never store an address or identifier.
 */
function safePropValue(value: string): boolean {
  if (!value || value.length > 200) return false;
  for (let i = 0; i < value.length; i++) {
    const code = value.charCodeAt(i);
    if (code < 32 || code === 127) return false;
  }
  if (value.includes("://") || value.includes("//")) return false;
  if (/[?&#=]/.test(value)) return false;
  if (value.includes("@")) return false;
  if (/^[0-9a-f]{16}$/.test(value)) return false;
  return true;
}

function writtenProps(payload: EventPayload): Record<string, string | number | boolean> {
  const props: Record<string, string | number | boolean> = {};
  const raw = payload.props;
  let reasonFromProps: unknown;
  if (raw && typeof raw === "object" && !Array.isArray(raw)) {
    const entries = raw as Record<string, unknown>;
    reasonFromProps = entries.reason;
    for (const [key, value] of Object.entries(entries)) {
      if (key === "reason" || STRIPPED_PROPS.has(key) || !/^[a-z][a-z0-9_]{0,39}$/.test(key)) continue;
      if (typeof value === "string") {
        if (!safePropValue(value)) continue;
        props[key] = value;
      } else if (typeof value === "number" && Number.isFinite(value)) {
        props[key] = value;
      } else if (typeof value === "boolean") {
        props[key] = value;
      }
    }
  }
  const reason = readReason(reasonFromProps) ?? readReason(payload.reason);
  if (reason && safePropValue(reason)) props.reason = reason;
  return props;
}

function payloadProbe(payload: EventPayload): boolean {
  if (!payload.props || typeof payload.props !== "object" || Array.isArray(payload.props)) {
    return false;
  }
  const probe = (payload.props as Record<string, unknown>).probe;
  return probe === true || probe === 1 || probe === "1";
}

/**
 * Probe and automation traffic (x-shipsite-probe, x-shipsite-qa-visit) is
 * persisted like any event and flagged props.probe=1, never rejected.
 */
function probeRequest(request: Request): boolean {
  return Boolean(
    request.headers.get("x-shipsite-probe") || request.headers.get("x-shipsite-qa-visit"),
  );
}

function cleanPath(value: unknown): string {
  if (typeof value !== "string") return "";
  return value.split(/[?#]/, 1)[0].slice(0, 300);
}

function dbFrom(value: unknown): D1Database | null {
  if (!value || typeof value !== "object") return null;
  const record = value as { DB?: D1Database; prepare?: unknown };
  if (record.DB && typeof record.DB.prepare === "function") return record.DB;
  if (typeof record.prepare === "function") return record as D1Database;
  return null;
}

async function readDb(request: Request): Promise<D1Database | null> {
  const scoped = request as Request & { env?: unknown };
  const g = globalThis as {
    DB?: unknown;
    env?: unknown;
    __env?: unknown;
  };
  const direct = dbFrom(scoped.env) ?? dbFrom(g.DB) ?? dbFrom(g.env) ?? dbFrom(g.__env);
  if (direct) return direct;
  try {
    // Runtime-only so a Node build without the Workers module still starts.
    // eslint-disable-next-line no-new-func, no-implied-eval, @typescript-eslint/no-implied-eval
    const load = new Function('return import("cloudflare:workers")') as () => Promise<{
      env?: unknown;
      default?: unknown;
    }>;
    const loaded = await load();
    return dbFrom(loaded?.env) ?? dbFrom(loaded?.default) ?? dbFrom(loaded);
  } catch {
    return null;
  }
}

const INSERT_SQL =
  "INSERT INTO shipsite_events (id, name, path, props, occurred_at, sid) VALUES (?, ?, ?, ?, ?, ?)";

async function insertRow(db: D1Database, row: StoredEvent): Promise<void> {
  await db
    .prepare(INSERT_SQL)
    .bind(row.id, row.name, row.path, row.props, row.occurred_at, row.sid)
    .run();
}

async function writeRow(db: D1Database, row: StoredEvent): Promise<void> {
  try {
    await insertRow(db, row);
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    if (/no such table/i.test(message)) {
      await db
        .prepare(
          "CREATE TABLE IF NOT EXISTS shipsite_events (id TEXT PRIMARY KEY, name TEXT, path TEXT, props TEXT, occurred_at TEXT, sid TEXT)",
        )
        .run();
      await db
        .prepare(
          "CREATE INDEX IF NOT EXISTS idx_shipsite_events_occurred_at ON shipsite_events (occurred_at)",
        )
        .run();
      await insertRow(db, row);
      return;
    }
    if (/no column named sid/i.test(message)) {
      await db.prepare("ALTER TABLE shipsite_events ADD COLUMN sid TEXT").run();
      await insertRow(db, row);
      return;
    }
    throw error;
  }
}

async function persist(request: Request, row: StoredEvent): Promise<void> {
  recordedSiteEvents.push(row);
  if (recordedSiteEvents.length > 1000) recordedSiteEvents.shift();
  const db = await readDb(request);
  if (!db) return;
  await writeRow(db, row);
}

/**
 * POST /api/_site/events — served from the %5Fsite folder so the App Router
 * does not treat it as a private path. Accepts {name, path, props, sid,
 * occurred_at}; the Worker stamps its own occurred_at.
 */
export async function POST(request: Request) {
  let payload: EventPayload;
  try {
    const parsed: unknown = await request.json();
    if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
      return NextResponse.json({ ok: false, error: "invalid_body" }, { status: 400 });
    }
    payload = parsed;
  } catch {
    return NextResponse.json({ ok: false, error: "invalid_json" }, { status: 400 });
  }

  const { name } = payload;
  if (typeof name !== "string" || !EVENT_NAME.test(name)) {
    return NextResponse.json({ ok: false, error: "invalid_name" }, { status: 400 });
  }

  if (REFUSED_NAMES.has(name)) {
    return NextResponse.json({ ok: false, error: "refused" }, { status: 400 });
  }

  const props = writtenProps(payload);
  if (probeRequest(request) || payloadProbe(payload)) props.probe = 1;

  const row: StoredEvent = {
    id: eventId(),
    name,
    path: cleanPath(payload.path),
    props: JSON.stringify(props),
    occurred_at: new Date().toISOString(),
    sid: typeof payload.sid === "string" ? payload.sid.slice(0, 64) : "",
  };

  try {
    await persist(request, row);
  } catch (error) {
    console.error("shipsite_events_write_failed", error);
  }

  const response: {
    ok: true;
    id: string;
    name: string;
    reason?: string;
    props?: Record<string, string | number | boolean>;
  } = { ok: true, id: row.id, name };
  if (typeof props.reason === "string") {
    response.reason = props.reason;
    response.props = props;
  }
  return NextResponse.json(response);
}

export function GET() {
  return NextResponse.json(
    { ok: false, error: "method_not_allowed" },
    { status: 405, headers: { Allow: "POST" } },
  );
}
