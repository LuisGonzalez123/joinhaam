import type { NextConfig } from "next";
import path from "path";
import { fileURLToPath } from "url";

const rootDir = path.dirname(fileURLToPath(import.meta.url));

const nextConfig: NextConfig = {
  cacheComponents: true,
  partialPrefetching: true,
  // Phone / LAN testing: allow network host to load Next dev assets
  allowedDevOrigins: ["127.0.0.1", "192.168.1.211"],
  turbopack: {
    root: rootDir,
  },
};

export default nextConfig;
