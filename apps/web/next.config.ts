import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  transpilePackages: ["@vlives/ui", "@vlives/shared", "@vlives/game-contracts"],
};

export default nextConfig;
