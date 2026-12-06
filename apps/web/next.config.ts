import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Compile the shared TypeScript package from source.
  transpilePackages: ["@nutriqa/core"],
};

export default nextConfig;
