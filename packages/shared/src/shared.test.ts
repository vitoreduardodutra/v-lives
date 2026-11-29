import { describe, expect, it } from "vitest";
import { z } from "zod";
import { APP_NAME, err, ok, parseEnv } from "./index.js";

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
});
