import { loadEnvConfig } from "@next/env";
import type { NextConfig } from "next";
import path from "node:path";

// One .env at the repo root serves workers and the app.
loadEnvConfig(path.resolve(__dirname, ".."));

const nextConfig: NextConfig = {
  transpilePackages: ["@suvivour/core"],
  serverExternalPackages: ["@supabase/supabase-js"],
};

export default nextConfig;
