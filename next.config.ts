import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Tester sur un vrai téléphone : DEV_ORIGIN=192.168.1.20 pnpm dev
  allowedDevOrigins: process.env.DEV_ORIGIN ? [process.env.DEV_ORIGIN] : [],
  turbopack: {
    rules: { "*.css": { loaders: ["@tailwindcss/turbopack"], as: "*.css" } },
  },
};

export default nextConfig;
