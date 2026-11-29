import { describe, expect, it } from "vitest";
import { SessionService } from "./session.service.js";

describe("SessionService", () => {
  it("creates the demonstrative session automatically", () => {
    const service = new SessionService();

    expect(service.hasSession("phase-0-demo")).toBe(true);
    expect(service.getSnapshot("phase-0-demo")).toMatchObject({
      sessionId: "phase-0-demo",
      gameType: "musical-chairs",
      status: "IDLE",
      playerCount: 0,
      round: 0,
    });
  });

  it("returns null for an unknown session", () => {
    const service = new SessionService();

    expect(service.getSnapshot("unknown-session")).toBeNull();
    expect(service.hasSession("unknown-session")).toBe(false);
  });

  it("prevents duplicate session IDs", () => {
    const service = new SessionService();

    expect(() =>
      service.createSession("phase-0-demo", "musical-chairs"),
    ).toThrow(/already exists/);
  });

  it("rejects empty session IDs", () => {
    const service = new SessionService();

    expect(() =>
      service.createSession("   ", "musical-chairs"),
    ).toThrow(/cannot be empty/);
  });
});
