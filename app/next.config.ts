import type { NextConfig } from "next";
import path from "node:path";

const root = path.resolve(process.cwd(), "..");

const nextConfig: NextConfig = {
  transpilePackages: ["@suvivour/core"],
  outputFileTracingRoot: root,
  turbopack: { root },
};

export default nextConfig;
