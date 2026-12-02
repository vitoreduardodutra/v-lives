import { describe, expect, it } from "vitest";
import { z } from "zod";
import { APP_NAME, asSessionId, asViewerId, err, ok, parseEnv } from "./index.js";

describe("@vlives/shared", () => {
  it("exposes platform constants", () => {
    expect(APP_NAME).toBe("V-Lives");
  });

  it("validates environment variables with Zod", () => {
    const schema = z.object({
      PORT: z.coerce.number().int().positive(),
    });

    const result = parseEnv(schema, { PORT: "3001" });
    expect(result.PORT).toBe(3001);
    expect(() => parseEnv(schema, { PORT: "invalid" })).toThrow(/Invalid environment/);
  });

  it("creates discriminated Result values", () => {
    const success = ok(42);
    const failure = err("failed");

    expect(success).toEqual({ ok: true, value: 42 });
    expect(failure).toEqual({ ok: false, error: "failed" });
  });
  it("creates branded session and viewer identifiers", () => {
    expect(asSessionId("session-123")).toBe("session-123");
    expect(asViewerId("viewer-456")).toBe("viewer-456");
  });
});
