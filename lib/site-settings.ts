type AnalyticsTags = {
  ga4?: string;
  clarity?: string;
  gtm?: string;
  cloudflare?: string;
  plausible?: { src: string; domain: string };
};

export const siteConfig: { analyticsTags: AnalyticsTags } = {
  analyticsTags: {
    ga4: "G-BGM22RJ6Y6",
    clarity: "zr6rqw0hne",
    gtm: "GTM-W7NWK76W",
    cloudflare: "2d6cc5055b594666a50c3afc59a10c41",
    plausible: {
      src: "https://plausible.shipsolo.io/js/script.js",
      domain: "phiratio.app",
    },
  },
};

export const analyticsTags = siteConfig.analyticsTags;

export type AnalyticsMode = "none" | "aggregate" | "session";

/**
 * The site's measurement mode: "session" — nothing is reported until the
 * visitor agrees through the site's consent control, and Do Not Track or
 * Global Privacy Control silences measurement outright. The privacy page
 * states this word for word.
 */
export const runtimePrivacy: { analytics: AnalyticsMode } = {
  analytics: "session",
};
