import { runtimePrivacy } from "./site-settings";

export type AnalyticsEvent = {
  name:
    | "photo_added"
    | "export_preview"
    | "export_hd"
    | "export_pdf"
    | "checkout_started"
    | "checkout_test_success"
    | "checkout_test_cancel"
    | "license_restored"
    | "task_start"
    | "task_complete"
    | "export";
  source?: string;
  reason?: string;
};

export type SiteEventProps = Record<string, string | number | boolean>;

/**
 * Every name the site reports to its own event record: the product events
 * above plus page_view and the plan's funnel events. The Worker route still
 * validates each name and refuses the payment-owned ones with a 400.
 */
export type TrackEventName =
  | AnalyticsEvent["name"]
  | "page_view"
  | "task_error"
  | "paywall_shown"
  | "cta_click"
  | "tool_job"
  | "first_paid_use";

type ShipsiteEventRecord = { name: string; path: string; at: string };

type ReporterWindow = Window & {
  __phiratioEvents?: AnalyticsEvent[];
  __shipsiteEvents?: ShipsiteEventRecord[];
  __shipsiteProbe?: boolean;
  __shipsiteQaVisit?: boolean;
  dataLayer?: unknown[];
  gtag?: (...args: unknown[]) => void;
  clarity?: ((...args: unknown[]) => void) & { q?: IArguments[] };
  plausible?: (name: string, options: { props: SiteEventProps }) => void;
};

const CONSENT_KEY = "shipsite:consent";
const SID_KEY = "shipsite:sid";
const FIRST_VISIT_KEY = "shipsite:first-visit";
const LANDING_KEY = "shipsite:landing";
const SID_TTL_MS = 30 * 60 * 1000;
const UTM_KEYS = ["utm_source", "utm_medium", "utm_campaign", "utm_content"] as const;
const SHORT_CODE = /^[a-z0-9][a-z0-9_.-]{0,39}$/;
const SID_PATTERN = /^[0-9a-f]{16}$/;

let consentState: boolean | null = null;
let pendingEntrance: { path: string; props: SiteEventProps } | null = null;
let pageViewReported = false;

function cleanPath(value: string): string {
  return value.split(/[?#]/, 1)[0].slice(0, 300);
}

/** True when the browser signals Do Not Track or Global Privacy Control. */
function privacySignalSet(): boolean {
  if (typeof window === "undefined") return false;
  const nav = navigator as Navigator & {
    doNotTrack?: string | null;
    globalPrivacyControl?: boolean;
  };
  const legacy = (window as unknown as { doNotTrack?: string | null }).doNotTrack;
  const dnt = nav.doNotTrack ?? legacy;
  return dnt === "1" || dnt === "yes" || nav.globalPrivacyControl === true;
}

/**
 * Shipsite's own checks and browser automation. Their traffic is marked
 * props.probe=1 and never counted as visitor data, so it can report without a
 * visitor's consent; DNT and GPC silence it all the same.
 */
function probeContext(): boolean {
  if (typeof window === "undefined") return false;
  const nav = navigator as Navigator & { webdriver?: boolean };
  const w = window as ReporterWindow;
  return (
    nav.webdriver === true || w.__shipsiteProbe === true || w.__shipsiteQaVisit === true
  );
}

/** The visitor's consent, restored once from the site's consent control. */
function consentGiven(): boolean {
  if (consentState === null) {
    try {
      consentState = window.localStorage.getItem(CONSENT_KEY) === "1";
    } catch {
      // Storage blocked: treat consent as absent.
      consentState = false;
    }
  }
  return consentState;
}

/**
 * True when an event may leave the page: never under DNT/GPC or with
 * measurement off, otherwise with the visitor's consent or for marked probe
 * traffic in an automation context.
 */
function transmissionAllowed(): boolean {
  if (privacySignalSet()) return false;
  if (runtimePrivacy.analytics === "none") return false;
  if (consentGiven()) return true;
  return probeContext();
}

/**
 * The visit id in the "session" mode after consent: 16 random hex characters
 * in sessionStorage with the time of the tab's last event, made anew in a new
 * tab or after 30 minutes without an event. Never a cookie, never in
 * localStorage, never derived from the address or the browser.
 */
function currentSid(): string {
  if (runtimePrivacy.analytics !== "session" || !consentGiven()) return "";
  try {
    const now = Date.now();
    const raw = window.sessionStorage.getItem(SID_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as { sid?: unknown; at?: unknown };
      if (
        typeof parsed.sid === "string" &&
        SID_PATTERN.test(parsed.sid) &&
        typeof parsed.at === "number" &&
        now - parsed.at < SID_TTL_MS
      ) {
        window.sessionStorage.setItem(SID_KEY, JSON.stringify({ sid: parsed.sid, at: now }));
        return parsed.sid;
      }
    }
    const bytes = new Uint8Array(8);
    crypto.getRandomValues(bytes);
    let sid = "";
    for (const byte of bytes) sid += byte.toString(16).padStart(2, "0");
    window.sessionStorage.setItem(SID_KEY, JSON.stringify({ sid, at: now }));
    return sid;
  } catch {
    // Storage blocked: report the event as an anonymous count instead.
    return "";
  }
}

/** True when this browser opened the site on an earlier day (a date, not an id). */
function returningVisitor(): boolean {
  try {
    const today = new Date().toISOString().slice(0, 10);
    const prior = window.localStorage.getItem(FIRST_VISIT_KEY);
    if (!prior) {
      window.localStorage.setItem(FIRST_VISIT_KEY, today);
      return false;
    }
    return prior < today;
  } catch {
    return false;
  }
}

/**
 * The page_view props of this load: entrance when the visit opens here (a
 * fresh navigation from no referrer or another host), then — only when each
 * is present — the host of the external referrer and validated utm_source,
 * utm_medium, utm_campaign and the placement-only utm_content. The raw
 * address, its query string and every identifier stay out.
 */
function entranceProps(): SiteEventProps {
  const props: SiteEventProps = {};
  const params = new URLSearchParams(window.location.search);
  for (const key of UTM_KEYS) {
    const value = params.get(key);
    if (value && SHORT_CODE.test(value)) props[key] = value;
  }
  let referrerHost = "";
  if (document.referrer) {
    try {
      const host = new URL(document.referrer).hostname;
      if (host && host !== window.location.hostname) referrerHost = host;
    } catch {
      referrerHost = "";
    }
  }
  const navigation = performance.getEntriesByType("navigation")[0] as
    | PerformanceNavigationTiming
    | undefined;
  const reloaded = navigation ? navigation.type === "reload" : false;
  if (!reloaded && (!document.referrer || referrerHost !== "")) props.entrance = true;
  if (referrerHost) props.referrer = referrerHost;
  return props;
}

/** Consented session-mode extras: the returning flag and the landing page. */
function finalizeEntrance(props: SiteEventProps, path: string): SiteEventProps {
  if (runtimePrivacy.analytics !== "session" || !consentGiven()) return props;
  const full: SiteEventProps = { ...props, returning: returningVisitor() };
  if (full.entrance === true) {
    try {
      window.sessionStorage.setItem(LANDING_KEY, path);
    } catch {
      // Storage blocked: the landing page is simply not kept.
    }
  }
  return full;
}

/** Mirror the step to the analytics platforms the page loads (production only). */
function reportToVendors(name: string, props: SiteEventProps): void {
  const w = window as ReporterWindow;
  try {
    w.gtag?.("event", name, props);
  } catch {
    // A blocked tag must not drop the site's own event.
  }
  try {
    w.plausible?.(name, { props });
  } catch {
    // Same for Plausible.
  }
  try {
    w.clarity?.("event", name);
    w.clarity?.("set", "funnel_step", name);
  } catch {
    // Same for Clarity.
  }
}

/** The POST to /api/_site/events: sendBeacon first, keepalive fetch as fallback. */
function transmit(name: string, path: string, props: SiteEventProps): void {
  const body = JSON.stringify({ name, path, props, sid: currentSid() });
  const url = "/api/_site/events";
  if (
    typeof navigator.sendBeacon === "function" &&
    navigator.sendBeacon(url, new Blob([body], { type: "application/json" }))
  ) {
    return;
  }
  void fetch(url, {
    method: "POST",
    body,
    keepalive: true,
    headers: { "content-type": "application/json" },
  })
    .then((response) => {
      void response.body?.cancel();
    })
    .catch(() => {});
}

/**
 * The one reporting path for every site event. It gates on DNT/GPC and the
 * site's consent, marks automation traffic with props.probe=1, keeps the
 * kit's in-page record, mirrors the step to the loaded platforms on
 * production, and POSTs {name, path, props, sid} to /api/_site/events once.
 */
function report(name: TrackEventName, path: string, props: SiteEventProps): void {
  if (typeof window === "undefined") return;
  if (!transmissionAllowed()) return;
  const w = window as ReporterWindow;
  const fullProps: SiteEventProps = { ...props };
  if (probeContext()) fullProps.probe = 1;
  w.__shipsiteEvents = w.__shipsiteEvents ?? [];
  w.__shipsiteEvents.push({ name, path, at: new Date().toISOString() });
  if (process.env.NEXT_PUBLIC_BUILD_ENV === "production") reportToVendors(name, fullProps);
  transmit(name, path, fullProps);
}

/**
 * The site's consent control calls allowMeasurement(true or false), or
 * dispatches CustomEvent("shipsite:analytics-consent", {detail}) on window.
 * Granting consent first reports the page's held-back page_view entrance;
 * withdrawal clears the visit id and the landing page at once.
 */
export function allowMeasurement(allowed: boolean): void {
  if (typeof window === "undefined") return;
  consentState = allowed;
  try {
    window.localStorage.setItem(CONSENT_KEY, allowed ? "1" : "0");
  } catch {
    // Storage blocked: the in-memory state still governs this page.
  }
  if (!allowed) {
    try {
      window.sessionStorage.removeItem(SID_KEY);
      window.sessionStorage.removeItem(LANDING_KEY);
    } catch {
      // Nothing was stored to remove.
    }
    return;
  }
  const pending = pendingEntrance;
  pendingEntrance = null;
  if (pending) report("page_view", pending.path, finalizeEntrance(pending.props, pending.path));
}

if (typeof window !== "undefined") {
  window.addEventListener("shipsite:analytics-consent", (event: Event) => {
    allowMeasurement(Boolean((event as CustomEvent).detail));
  });
}

/**
 * The one shared reporter for the site's event record. Call it at the moment
 * each event happens — task_start when the tool starts, task_complete when
 * the result is there, export on the download press, task_error with a short
 * reason code — never on page load. It holds no vendor code; loading the
 * tags is the layout component's job, and page_view has trackPageView.
 */
export function trackEvent(
  name: TrackEventName,
  path?: string,
  props: SiteEventProps = {},
): void {
  if (typeof window === "undefined") return;
  report(name, cleanPath(path ?? window.location.pathname), props);
}

/**
 * Record each product event for this tab and report it through trackEvent —
 * the one path to the site event route. source and reason stay the short
 * codes the caller supplies; nothing else about the visit is attached here.
 */
export function track(event: AnalyticsEvent) {
  if (typeof window === "undefined") return;
  const w = window as ReporterWindow;
  w.__phiratioEvents = w.__phiratioEvents ?? [];
  w.__phiratioEvents.push(event);
  const props: SiteEventProps = {};
  if (event.source) props.source = event.source;
  if (event.reason) props.reason = event.reason;
  trackEvent(event.name, window.location.pathname, props);
}

/**
 * Report page_view for this page load through the same helper, with the
 * entrance props of the visit. Under an absent consent it is held in memory
 * only and reported if the visitor agrees through the consent control.
 */
export function trackPageView(): void {
  if (typeof window === "undefined") return;
  if (privacySignalSet() || runtimePrivacy.analytics === "none") return;
  if (pageViewReported) return;
  pageViewReported = true;
  const path = cleanPath(window.location.pathname);
  const props = entranceProps();
  if (transmissionAllowed()) {
    report("page_view", path, finalizeEntrance(props, path));
    return;
  }
  pendingEntrance = { path, props };
}
