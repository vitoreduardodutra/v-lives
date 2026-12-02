import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  devIndicators: false,
  transpilePackages: ["@vlives/ui", "@vlives/shared", "@vlives/game-contracts"],
};

export default nextConfig;
