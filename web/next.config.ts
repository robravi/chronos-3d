import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Keeps the dev badge out of the studio-mode edition renders.
  devIndicators: false,
};

export default nextConfig;
