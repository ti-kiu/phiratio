type AnalyticsTags = {
  ga4?: string;
  clarity?: string;
  gtm?: string;
};

export const siteConfig: { analyticsTags: AnalyticsTags } = {
  analyticsTags: {
    ga4: "G-BGM22RJ6Y6",
    clarity: "zr6rqw0hne",
    gtm: "GTM-W7NWK76W",
  },
};

export const analyticsTags = siteConfig.analyticsTags;
