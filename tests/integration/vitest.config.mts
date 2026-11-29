import path from "node:path";
import { defineConfig } from "vitest/config";

export default defineConfig({
  test: {
    include: ["tests/integration/**/*.test.ts"],
  },
  resolve: {
    alias: {
      "@vlives/shared": path.resolve("packages/shared/src/index.ts"),
      "@vlives/game-contracts": path.resolve("packages/game-contracts/src/index.ts"),
      "@vlives/game-engine": path.resolve("packages/game-engine/src/index.ts"),
      "@vlives/tiktok-integration": path.resolve("packages/tiktok-integration/src/index.ts"),
    },
  },
});
