import { NextResponse } from "next/server";

const REFUSED_NAMES = new Set([
  "purchase",
  "refund",
  "checkout_started",
  "checkout_completed",
]);

const EVENT_NAME = /^[a-z][a-z0-9_]{1,39}$/;

type EventPayload = {
  name?: unknown;
};

function eventId(): string {
  const bytes = new Uint8Array(8);
  crypto.getRandomValues(bytes);
  let hex = "";
  for (const byte of bytes) hex += byte.toString(16).padStart(2, "0");
  return `evt_${hex}`;
}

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

  return NextResponse.json({ ok: true, id: eventId(), name });
}

export function GET() {
  return NextResponse.json(
    { ok: false, error: "method_not_allowed" },
    { status: 405, headers: { Allow: "POST" } },
  );
}
