import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Authenticated pages read the session on every request. Cache Components
  // would force a Suspense boundary around each of those reads, so the MVP
  // keeps the classic dynamic rendering model.
  // The dev server allows localhost by default. 127.0.0.1 is a different host
  // name, and without this entry the browser blocks the client JavaScript.
  allowedDevOrigins: ["127.0.0.1"],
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
