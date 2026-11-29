import { describe, expect, it } from "vitest";
import {
  gameSessionSnapshotSchema,
  normalizedStreamEventSchema,
  overlayJoinPayloadSchema,
} from "./index.js";

describe("@vlives/game-contracts", () => {
  it("validates game session snapshot", () => {
    const parsed = gameSessionSnapshotSchema.parse({
      sessionId: "session-001",
      gameType: "musical-chairs",
      status: "IDLE",
      playerCount: 0,
      round: 0,
      updatedAt: new Date().toISOString(),
    });

    expect(parsed.gameType).toBe("musical-chairs");
  });

  it("validates normalized chat and gift events", () => {
    const chat = normalizedStreamEventSchema.parse({
      kind: "chat",
      viewer: {
        viewerId: "viewer-1",
        username: "test_user",
        displayName: "Test User",
      },
      message: "!join",
      timestamp: new Date().toISOString(),
    });

    expect(chat.kind).toBe("chat");
  });

  it("validates overlay join payload", () => {
    const payload = overlayJoinPayloadSchema.parse({ sessionId: "session-001" });
    expect(payload.sessionId).toBe("session-001");
  });
});
