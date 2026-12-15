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

/**
 * The one shared reporter for the site's event record. Call it at the moment
 * each event happens — page_view when the page view happens, task_start when
 * the tool starts, export on the download press — never on page load. It
 * appends to window.__shipsiteEvents for previews and QA and POSTs
 * {name, path, props, sid} to /api/_site/events. It holds no analytics
 * vendor code; loading the tags is the layout component's job.
 */
export function trackEvent(
  name: TrackEventName,
  path?: string,
  props: SiteEventProps = {},
): void {
  if (typeof window === "undefined") return;
  const eventPath = path ?? window.location.pathname;
  const target = window as Window & { __shipsiteEvents?: ShipsiteEventRecord[] };
  target.__shipsiteEvents = target.__shipsiteEvents ?? [];
  target.__shipsiteEvents.push({ name, path: eventPath, at: new Date().toISOString() });

  const body = JSON.stringify({ name, path: eventPath, props, sid: "" });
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
 * Record each product event for this tab, tag the Clarity session with that
 * step, and report it through trackEvent — the one path to the site event
 * route. Calculator steps are task_start, task_complete and export; reason is
 * included when the caller has one.
 */
export function track(event: AnalyticsEvent) {
  if (typeof window === "undefined") return;
  const name = event.name;
  const target = window as Window & {
    __phiratioEvents?: AnalyticsEvent[];
    __shipsiteEvents?: { name: string; path: string; at: string }[];
  };
  target.__phiratioEvents = target.__phiratioEvents ?? [];
  target.__phiratioEvents.push(event);

  let clarityReported = false;
  function clarity(action: "event" | "set", step: string, value?: string) {
    if (clarityReported) return;
    if (action === "event" && step !== name) return;
    if (action === "set" && (step !== "funnel_step" || value !== name)) return;
    clarityReported = true;
    try {
      window.clarity?.("event", name);
      window.clarity?.("set", "funnel_step", name);
    } catch {
      // A blocked tag must not drop the site's own event.
    }
  }
  clarity("event", name);
  clarity("set", "funnel_step", name);

  const props: SiteEventProps = {};
  if (event.source) props.source = event.source;
  if (event.reason) props.reason = event.reason;
  trackEvent(event.name, window.location.pathname, props);
}
