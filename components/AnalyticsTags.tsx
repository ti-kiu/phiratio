"use client";

import { useEffect } from "react";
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
    if (process.env.NEXT_PUBLIC_BUILD_ENV !== "production") return;

    const tags = siteConfig.analyticsTags;

    if (tags.ga4) {
      const ga4 = tags.ga4;
      window.dataLayer = window.dataLayer || [];
      const gtag = function gtag() {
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

    if (tags.clarity) {
      const clarityId = tags.clarity;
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

    if (tags.gtm) {
      const gtm = tags.gtm;
      const dataLayer = (window.dataLayer = window.dataLayer || []);
      dataLayer.push({ "gtm.start": Date.now(), event: "gtm.js" });
      const script = document.createElement("script");
      script.async = true;
      script.src = `https://www.googletagmanager.com/gtm.js?id=${gtm}`;
      document.head.appendChild(script);
    }
  }, []);

  return null;
}
