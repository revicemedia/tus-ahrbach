import type { NextConfig } from "next";
import { legacyRedirects } from "./lib/legacyRedirects";

const nextConfig: NextConfig = {
  // Dev-Server auch im Heimnetz testen (Handy, Tablet): sonst blockt Next die Dev-Assets und die Seite bleibt ohne JS
  allowedDevOrigins: ["192.168.178.*"],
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
