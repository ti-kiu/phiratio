import type { NextConfig } from "next";

const analyticsHosts = [
  "https://www.googletagmanager.com",
  "https://*.google-analytics.com",
  "https://*.clarity.ms",
  "https://static.cloudflareinsights.com",
  "https://cloudflareinsights.com",
  "https://plausible.shipsolo.io",
].join(" ");

function productionContentSecurityPolicy(): string {
  return [
    `script-src 'self' 'unsafe-inline' 'unsafe-eval' blob: ${analyticsHosts}`,
    `connect-src 'self' ${analyticsHosts}`,
  ].join("; ");
}

const nextConfig: NextConfig = {
  trailingSlash: true,
  skipTrailingSlashRedirect: true,
  poweredByHeader: false,
  cacheComponents: true,
  partialPrefetching: true,
  allowedDevOrigins: ["127.0.0.1", "localhost"],
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
  async headers() {
    if (process.env.NEXT_PUBLIC_BUILD_ENV !== "production") return [];
    return [
      {
        source: "/:path*",
        headers: [
          {
            key: "Content-Security-Policy",
            value: productionContentSecurityPolicy(),
          },
        ],
      },
    ];
  },
};

export default nextConfig;
