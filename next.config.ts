import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    // All images are inline base64 - no remote domains needed
    remotePatterns: [],
  },
};

export default nextConfig;
