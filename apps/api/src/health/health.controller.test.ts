import { describe, expect, it } from "vitest";
import { loadApiEnv } from "../config/env.js";
import { HealthController } from "./health.controller.js";

describe("HealthController", () => {
  it("returns ok health payload", () => {
    const controller = new HealthController();
    const health = controller.getHealth();

    expect(health.status).toBe("ok");
    expect(health.service).toBe("v-lives-api");
    expect(health.websocketNamespace).toBe("/overlay");
  });

  it("parses default API environment in test mode", () => {
    const env = loadApiEnv({ NODE_ENV: "test" });

    expect(env.API_PORT).toBe(3002);
    expect(env.NODE_ENV).toBe("test");
  });

  it("requires a session secret outside test mode", () => {
    expect(() => loadApiEnv({ NODE_ENV: "development" })).toThrow();
  });

  it("rejects an invalid session secret", () => {
    expect(() =>
      loadApiEnv({
        NODE_ENV: "development",
        SESSION_SECRET: "invalid-secret",
      }),
    ).toThrow();
  });

  it("accepts a valid session secret", () => {
    const env = loadApiEnv({
      NODE_ENV: "development",
      SESSION_SECRET: "a".repeat(64),
    });

    expect(env.SESSION_SECRET).toBe("a".repeat(64));
  });
});