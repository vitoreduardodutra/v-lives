import { SOCKET_NAMESPACES } from "@vlives/game-contracts";
import { describe, expect, it } from "vitest";
import { APP_NAME, getOverlayEnv } from "./config/env.js";

describe("@vlives/game-overlay", () => {
  it("loads overlay defaults and contracts", () => {
    const env = getOverlayEnv();
    expect(APP_NAME).toBe("V-Lives");
    expect(env.VITE_API_URL).toBe("http://localhost:3001");
    expect(env.VITE_WS_URL).toBe("http://localhost:3001");
    expect(SOCKET_NAMESPACES.overlay).toBe("/overlay");
  });
});
