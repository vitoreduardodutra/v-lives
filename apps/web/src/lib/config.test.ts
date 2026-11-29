import { describe, expect, it } from "vitest";
import { APP_NAME, getWebPublicConfig } from "../lib/config.js";

describe("@vlives/web config", () => {
  it("loads default public URLs", () => {
    const config = getWebPublicConfig();
    expect(APP_NAME).toBe("V-Lives");
    expect(config.NEXT_PUBLIC_API_URL).toBe("http://localhost:3001");
    expect(config.NEXT_PUBLIC_OVERLAY_URL).toBe("http://localhost:5173");
  });
});
