"use client";

import { useEffect } from "react";
import { trackPageView } from "@/lib/analytics";
import { siteConfig } from "@/lib/site-settings";

type ClarityFn = ((...args: unknown[]) => void) & {
  q?: IArguments[];
};

declare global {
  interface Window {
    dataLayer?: unknown[];
    gtag?: (...args: unknown[]) => void;
    clarity?: ClarityFn;
  }
}

export function AnalyticsTags() {
  useEffect(() => {
    // The page view is reported through the site's own event helper on every
    // build, preview and production alike; the vendor tags below load on
    // production builds only.
    trackPageView();

    // Analytics load on the production build only, never on a preview.
    if (process.env.NEXT_PUBLIC_BUILD_ENV !== "production") return;

    const { analyticsTags } = siteConfig;

    if (analyticsTags.ga4) {
      const ga4 = analyticsTags.ga4;
      window.dataLayer = window.dataLayer || [];
      const gtag: (...args: unknown[]) => void = function gtag() {
        window.dataLayer?.push(arguments);
      };
      window.gtag = gtag;
      gtag("js", new Date());
      gtag("config", ga4);
      const script = document.createElement("script");
      script.async = true;
      script.src = `https://www.googletagmanager.com/gtag/js?id=${ga4}`;
      document.head.appendChild(script);
    }

    if (analyticsTags.clarity) {
      const clarityId = analyticsTags.clarity;
      window.clarity =
        window.clarity ||
        (function clarity() {
          const queued = window.clarity;
          if (!queued) return;
          const queue = (queued.q = queued.q || []);
          queue.push(arguments);
        } as ClarityFn);
      const script = document.createElement("script");
      script.async = true;
      script.src = `https://www.clarity.ms/tag/${clarityId}`;
      document.head.appendChild(script);
    }

    if (analyticsTags.gtm) {
      const gtm = analyticsTags.gtm;
      const dataLayer = (window.dataLayer = window.dataLayer || []);
      dataLayer.push({ "gtm.start": Date.now(), event: "gtm.js" });
      const script = document.createElement("script");
      script.async = true;
      script.src = `https://www.googletagmanager.com/gtm.js?id=${gtm}`;
      document.head.appendChild(script);
    }

    if (analyticsTags.cloudflare) {
      const script = document.createElement("script");
      script.defer = true;
      script.src = "https://static.cloudflareinsights.com/beacon.min.js";
      script.setAttribute(
        "data-cf-beacon",
        JSON.stringify({ token: analyticsTags.cloudflare }),
      );
      document.head.appendChild(script);
    }

    if (analyticsTags.plausible) {
      const script = document.createElement("script");
      script.defer = true;
      script.src = analyticsTags.plausible.src;
      script.setAttribute("data-domain", analyticsTags.plausible.domain);
      document.head.appendChild(script);
    }
  }, []);

  return null;
}
