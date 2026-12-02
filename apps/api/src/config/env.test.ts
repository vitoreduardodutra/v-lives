import { describe, expect, it } from "vitest";
import { isAllowedOrigin, loadApiEnv } from "./env.js";

const TEST_DATABASE_URL = "postgresql://vlives:password@localhost:5433/vlives_test?schema=public";

const TEST_SECRET = "a".repeat(64);

describe("API environment configuration", () => {
  it("uses the default local origins in test mode", () => {
    const env = loadApiEnv({ NODE_ENV: "test" });

    expect(env.API_CORS_ORIGIN).toEqual(["http://localhost:3000", "http://localhost:5173"]);
  });

  it("parses multiple configured origins and trims whitespace", () => {
    const env = loadApiEnv({
      NODE_ENV: "test",
      API_CORS_ORIGIN: " https://dashboard.example.com , https://overlay.example.com ",
    });

    expect(env.API_CORS_ORIGIN).toEqual([
      "https://dashboard.example.com",
      "https://overlay.example.com",
    ]);
  });

  it("rejects empty origins", () => {
    expect(() =>
      loadApiEnv({
        NODE_ENV: "test",
        API_CORS_ORIGIN: "https://dashboard.example.com, ",
      }),
    ).toThrow();
  });

  it("rejects origins containing paths", () => {
    expect(() =>
      loadApiEnv({
        NODE_ENV: "test",
        API_CORS_ORIGIN: "https://dashboard.example.com/panel",
      }),
    ).toThrow();
  });

  it("rejects origins with unsupported protocols", () => {
    expect(() =>
      loadApiEnv({
        NODE_ENV: "test",
        API_CORS_ORIGIN: "ftp://dashboard.example.com",
      }),
    ).toThrow();
  });

  it("rejects duplicate normalized origins", () => {
    expect(() =>
      loadApiEnv({
        NODE_ENV: "test",
        API_CORS_ORIGIN: "https://dashboard.example.com, https://dashboard.example.com/",
      }),
    ).toThrow();
  });

  it("requires DATABASE_URL outside test mode", () => {
    expect(() =>
      loadApiEnv({
        NODE_ENV: "development",
        SESSION_SECRET: TEST_SECRET,
      }),
    ).toThrow(/DATABASE_URL/);
  });

  it("accepts a valid production configuration", () => {
    const env = loadApiEnv({
      NODE_ENV: "production",
      DATABASE_URL: TEST_DATABASE_URL,
      SESSION_SECRET: TEST_SECRET,
      API_CORS_ORIGIN: "https://dashboard.example.com",
    });

    expect(env.NODE_ENV).toBe("production");
    expect(env.API_CORS_ORIGIN).toEqual(["https://dashboard.example.com"]);
  });

  it("checks origins against the centralized allowlist", () => {
    const allowedOrigins = ["http://localhost:3000", "https://dashboard.example.com"];

    expect(isAllowedOrigin("http://localhost:3000", allowedOrigins)).toBe(true);

    expect(isAllowedOrigin("https://attacker.example.com", allowedOrigins)).toBe(false);
  });
});
