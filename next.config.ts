import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  // Hide Next.js dev-tools badge (e.g. "Cache disabled") in development.
  // Compile and runtime errors are still reported.
  devIndicators: false,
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
};

export default nextConfig;
