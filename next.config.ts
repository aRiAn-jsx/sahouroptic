import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  output: "standalone",
  allowedDevOrigins: ["192.168.100.8"],
  turbopack: {
    rules: {
      // Keep CSS Modules on Next's native pipeline so their class exports
      // remain scoped; only the global entry imports Tailwind.
      "globals.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
