import type { NextConfig } from "next";
import { legacyRedirects } from "./lib/legacyRedirects";

const nextConfig: NextConfig = {
  /* config options here */
  experimental: {
    agentFeedback: true,
  },
  cacheComponents: true,
  partialPrefetching: true,
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
  async redirects() {
    return [
      // Kurzadresse für QR-Codes und Durchsagen beim Ahrbach-Cup
      { source: "/live", destination: "/verein/ahrbach-cup/live", permanent: false },
      ...legacyRedirects,
    ];
  },
};

export default nextConfig;
