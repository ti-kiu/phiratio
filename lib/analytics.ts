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

/**
 * Record each product event for this tab, tag the Clarity session with that
 * step, and POST it to the site event route. Calculator steps are task_start,
 * task_complete and export; reason is included when the caller has one.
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
  target.__shipsiteEvents = target.__shipsiteEvents ?? [];
  target.__shipsiteEvents.push({
    name,
    path: window.location.pathname,
    at: new Date().toISOString(),
  });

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

  const props: { source?: string; reason?: string } = {};
  if (event.source) props.source = event.source;
  if (event.reason) props.reason = event.reason;
  const body = {
    name,
    path: window.location.pathname,
    props,
    sid: "",
  };
  const url = "/api/_site/events";
  if (
    typeof navigator.sendBeacon === "function" &&
    navigator.sendBeacon(url, new Blob([JSON.stringify(body)], { type: "application/json" }))
  ) {
    return;
  }
  void fetch(url, {
    method: "POST",
    body: JSON.stringify(body),
    keepalive: true,
    headers: { "content-type": "application/json" },
  })
    .then((response) => {
      void response.body?.cancel();
    })
    .catch(() => {});
}
