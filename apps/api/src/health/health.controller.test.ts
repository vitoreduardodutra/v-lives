import { describe, expect, it } from "vitest";
import { loadApiEnv } from "../config/env.js";
import { HealthController } from "./health.controller.js";

const TEST_DATABASE_URL = "postgresql://vlives:password@localhost:5433/vlives_test?schema=public";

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
    expect(() =>
      loadApiEnv({
        NODE_ENV: "development",
        DATABASE_URL: TEST_DATABASE_URL,
      }),
    ).toThrow(/SESSION_SECRET/);
  });

  it("rejects an invalid session secret", () => {
    expect(() =>
      loadApiEnv({
        NODE_ENV: "development",
        DATABASE_URL: TEST_DATABASE_URL,
        SESSION_SECRET: "invalid-secret",
      }),
    ).toThrow();
  });

  it("accepts a valid session secret", () => {
    const env = loadApiEnv({
      NODE_ENV: "development",
      DATABASE_URL: TEST_DATABASE_URL,
      SESSION_SECRET: "a".repeat(64),
    });

    expect(env.SESSION_SECRET).toBe("a".repeat(64));
  });
});
