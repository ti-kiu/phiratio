import { NextResponse } from "next/server";
import { runtimePrivacy } from "@/lib/site-settings";

const REFUSED_NAMES = new Set([
  "purchase",
  "refund",
  "paid_task",
  "checkout_started",
  "checkout_completed",
]);

const EVENT_NAME = /^[a-z][a-z0-9_]{1,39}$/;
const SHORT_CODE = /^[a-z][a-z0-9_]{0,39}$/;
const CAMPAIGN_LABEL = /^[a-z0-9][a-z0-9_.-]{0,39}$/;
const VISIT_SID = /^[0-9a-f]{16}$/;
const UTM_KEYS = new Set(["utm_source", "utm_medium", "utm_campaign", "utm_content"]);
const SESSION_ONLY_REFS = new Set(["ref", "sfr", "attempt_id", "attemptid"]);

// Prop keys that would carry a visitor identifier, a raw address, or a
// client-supplied payment reference. The visit id belongs in sid, never props.
const STRIPPED_PROPS = new Set([
  "sid",
  "email",
  "url",
  "uri",
  "href",
  "user_id",
  "userid",
  "visitor_id",
  "visitorid",
  "ip",
  "query",
  "search",
  "landing_url",
  "order_id",
  "checkout_id",
  "payment_intent",
  "client_secret",
]);

type EventPayload = {
  name?: unknown;
  path?: unknown;
  props?: unknown;
  sid?: unknown;
  reason?: unknown;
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
 * Rows successfully written to the bound D1 in this isolate. Not a store:
 * with no readable event table the route returns 503 and records nothing.
 */
export const recordedSiteEvents: StoredEvent[] = [];

const RATE_LIMIT = 300;
const RATE_WINDOW_MS = 60_000;
const rateBuckets = new Map<string, { count: number; reset: number }>();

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
  if (!SHORT_CODE.test(reason)) return undefined;
  return reason;
}

/**
 * A short plain prop. Rejects raw URLs, query strings, emails, and bare
 * 16-hex visit references so props never store an address or identifier.
 */
function safePropValue(value: string): boolean {
  if (!value || value.length > 200) return false;
  for (let i = 0; i < value.length; i++) {
    const code = value.charCodeAt(i);
    if (code < 32 || code === 127) return false;
  }
  if (value.includes("://") || value.includes("//")) return false;
  if (/[?&#=\s]/.test(value)) return false;
  if (value.includes("@")) return false;
  if (VISIT_SID.test(value)) return false;
  return true;
}

function acceptProp(key: string, value: string): boolean {
  if (key.startsWith("utm_")) {
    return UTM_KEYS.has(key) && CAMPAIGN_LABEL.test(value);
  }
  return safePropValue(value);
}

function writtenProps(
  payload: EventPayload,
  allowSessionRefs: boolean,
): Record<string, string | number | boolean> {
  const props: Record<string, string | number | boolean> = {};
  const raw = payload.props;
  let reasonFromProps: unknown;
  if (raw && typeof raw === "object" && !Array.isArray(raw)) {
    const entries = raw as Record<string, unknown>;
    reasonFromProps = entries.reason;
    for (const [key, value] of Object.entries(entries)) {
      if (key === "reason" || !SHORT_CODE.test(key)) continue;
      if (SESSION_ONLY_REFS.has(key)) {
        if (allowSessionRefs && typeof value === "string" && VISIT_SID.test(value)) {
          props[key] = value;
        }
        continue;
      }
      if (STRIPPED_PROPS.has(key) || /(email|token|cookie|password|secret)/.test(key)) continue;
      if (typeof value === "string") {
        if (!acceptProp(key, value)) continue;
        props[key] = value;
      } else if (typeof value === "number" && Number.isFinite(value)) {
        props[key] = value;
      } else if (typeof value === "boolean") {
        props[key] = value;
      }
      if (Object.keys(props).length >= 24) break;
    }
  }
  const reason = readReason(reasonFromProps) ?? readReason(payload.reason);
  if (reason) props.reason = reason;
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

function trackingOptOut(request: Request): boolean {
  return request.headers.get("dnt") === "1" || request.headers.get("sec-gpc") === "1";
}

function cleanPath(value: unknown): string {
  if (typeof value !== "string") return "";
  let path = value.trim();
  if (!path) return "";
  if (path.includes("://") || path.startsWith("//")) {
    try {
      path = new URL(path).pathname;
    } catch {
      return "";
    }
  }
  path = path.split(/[?#]/, 1)[0];
  if (!path.startsWith("/")) return "";
  return path.slice(0, 300);
}

function visitSid(value: unknown, allowSid: boolean): string {
  if (!allowSid || runtimePrivacy.analytics !== "session") return "";
  if (typeof value !== "string" || !VISIT_SID.test(value)) return "";
  return value;
}

function isD1(value: unknown): value is D1Database {
  return Boolean(
    value && typeof value === "object" && typeof (value as D1Database).prepare === "function",
  );
}

function dbFrom(value: unknown): D1Database | null {
  if (isD1(value)) return value;
  if (!value || typeof value !== "object") return null;
  const record = value as Record<string, unknown>;
  try {
    if (isD1(record.DB)) return record.DB;
  } catch {
    return null;
  }
  for (const key of ["EVENTS_DB", "SHIPSITE_DB", "D1", "EVENTS", "SHIPSITE_EVENTS"]) {
    try {
      if (isD1(record[key])) return record[key] as D1Database;
    } catch {
      return isD1(record.DB) ? record.DB : null;
    }
  }
  try {
    for (const [key, candidate] of Object.entries(record)) {
      if (isD1(candidate) && /d1|event|database/i.test(key)) return candidate;
    }
    for (const candidate of Object.values(record)) {
      if (isD1(candidate)) return candidate;
    }
  } catch {
    return isD1(record.DB) ? record.DB : null;
  }
  return null;
}

async function readDb(request: Request, context?: unknown): Promise<D1Database | null> {
  const scoped = request as Request & { env?: unknown };
  const g = globalThis as {
    DB?: unknown;
    env?: unknown;
    __env?: unknown;
  };
  const ctx = context as { env?: unknown } | undefined;
  const direct =
    dbFrom(context) ??
    dbFrom(ctx?.env) ??
    dbFrom(scoped.env) ??
    dbFrom(g.DB) ??
    dbFrom(g.env) ??
    dbFrom(g.__env);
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

function rateLimited(request: Request): boolean {
  const qa = request.headers.get("x-shipsite-qa-visit");
  const ip = request.headers.get("cf-connecting-ip");
  if (!qa && !ip) return false;
  const key = qa ? `qa:${qa.slice(0, 80)}` : `ip:${ip.slice(0, 64)}`;
  const now = Date.now();
  const bucket = rateBuckets.get(key);
  if (!bucket || now >= bucket.reset) {
    if (rateBuckets.size > 5000) rateBuckets.clear();
    rateBuckets.set(key, { count: 1, reset: now + RATE_WINDOW_MS });
    return false;
  }
  bucket.count += 1;
  return bucket.count > RATE_LIMIT;
}

function unavailable() {
  return NextResponse.json({ ok: false, error: "storage_unavailable" }, { status: 503 });
}

/**
 * POST /api/_site/events — served from the %5Fsite folder so the App Router
 * does not treat it as a private path. Accepts {name, path, props, sid}.
 * The Worker stamps occurred_at. Payment names are refused. Without a
 * readable event table the route answers 503 and stores nothing.
 */
export async function POST(request: Request, context?: unknown) {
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

  if (runtimePrivacy.analytics === "none") {
    return new NextResponse(null, { status: 204 });
  }

  const probe = probeRequest(request) || payloadProbe(payload);
  const optedOut = trackingOptOut(request);
  if (optedOut && !probe) {
    return new NextResponse(null, { status: 204 });
  }

  if (rateLimited(request)) {
    return NextResponse.json({ ok: false, error: "rate_limited" }, { status: 429 });
  }

  const allowSessionRefs = runtimePrivacy.analytics === "session" && !optedOut;
  const props = writtenProps(payload, allowSessionRefs);
  if (probe) props.probe = 1;

  const row: StoredEvent = {
    id: eventId(),
    name,
    path: cleanPath(payload.path),
    props: JSON.stringify(props),
    occurred_at: new Date().toISOString(),
    sid: visitSid(payload.sid, allowSessionRefs),
  };

  let db: D1Database | null;
  try {
    db = await readDb(request, context);
  } catch {
    return unavailable();
  }
  if (!db) return unavailable();

  try {
    await writeRow(db, row);
  } catch {
    return unavailable();
  }

  recordedSiteEvents.push(row);
  if (recordedSiteEvents.length > 1000) recordedSiteEvents.shift();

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
