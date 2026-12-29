import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  serverExternalPackages: ["tedious"],
  async headers() {
    return [
      {
        source: "/devquest-runtime/sw.js",
        headers: [
          { key: "Service-Worker-Allowed", value: "/admin/studio/devquest" },
          {
            key: "Cache-Control",
            value: "no-cache, no-store, must-revalidate",
          },
        ],
      },
    ];
  },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
  images: {
    // Remote images from storage providers (added as accounts are wired).
    remotePatterns: [
      { protocol: "https", hostname: "*.public.blob.vercel-storage.com" },
      { protocol: "https", hostname: "*.r2.dev" },
      { protocol: "https", hostname: "avatars.githubusercontent.com" },
      { protocol: "https", hostname: "images.unsplash.com" },
    ],
  },
};

export default nextConfig;
