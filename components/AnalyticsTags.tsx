"use client";

import { useEffect } from "react";
import { analyticsTags } from "@/lib/site-settings";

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
    const clarityId = analyticsTags.clarity;
    if (clarityId) {
      const src = `https://www.clarity.ms/tag/${clarityId}`;
      if (!document.querySelector(`script[src="${src}"]`)) {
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
        script.src = src;
        document.head.appendChild(script);
      }
    }

    if (process.env.NEXT_PUBLIC_BUILD_ENV !== "production") return;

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

    if (analyticsTags.gtm) {
      const gtm = analyticsTags.gtm;
      const dataLayer = (window.dataLayer = window.dataLayer || []);
      dataLayer.push({ "gtm.start": Date.now(), event: "gtm.js" });
      const script = document.createElement("script");
      script.async = true;
      script.src = `https://www.googletagmanager.com/gtm.js?id=${gtm}`;
      document.head.appendChild(script);
    }
  }, []);

  if (!analyticsTags.clarity) return null;

  return <script async src={`https://www.clarity.ms/tag/${analyticsTags.clarity}`} />;
}
