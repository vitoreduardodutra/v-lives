import "reflect-metadata";
import { IncomingMessage } from "node:http";
import { Socket as NetSocket } from "node:net";
import { GATEWAY_OPTIONS } from "@nestjs/websockets/constants.js";
import type { GatewayMetadata } from "@nestjs/websockets";
import { afterEach, describe, expect, it, vi } from "vitest";
import {
  healthPingAckSchema,
  overlayJoinAckSchema,
  sessionHeartbeatPayloadSchema,
  type ClientToServerEvents,
  type ServerToClientEvents,
} from "@vlives/game-contracts";
import type { Socket } from "socket.io";
import { OverlayGateway } from "./overlay.gateway.js";
import type { SessionService } from "../sessions/session.service.js";

function hasAllowRequest(
  value: unknown,
): value is { allowRequest: NonNullable<GatewayMetadata["allowRequest"]> } {
  return (
    typeof value === "object" &&
    value !== null &&
    "allowRequest" in value &&
    typeof value.allowRequest === "function"
  );
}

function admitConnection(origin?: string): Promise<boolean> {
  const options: unknown = Reflect.getMetadata(GATEWAY_OPTIONS, OverlayGateway);

  if (!hasAllowRequest(options)) {
    throw new Error("Overlay gateway must configure allowRequest.");
  }

  const { allowRequest } = options;
  const request = new IncomingMessage(new NetSocket());
  if (origin !== undefined) {
    request.headers.origin = origin;
  }

  return new Promise((resolve) => {
    allowRequest(request, (_error, success) => resolve(success));
  });
}

function createGateway(sessionExists = true) {
  const hasSession = vi.fn<(sessionId: string) => boolean>().mockReturnValue(sessionExists);

  const sessions = { hasSession };
  const gateway = new OverlayGateway(sessions as unknown as SessionService);

  const join = vi.fn<(room: string) => Promise<void>>().mockResolvedValue(undefined);

  let emittedPayload: unknown;

  const emit = vi.fn((event: string, payload: unknown) => {
    if (event === "session:heartbeat") {
      emittedPayload = payload;
    }
  });

  const client = {
    join,
    emit,
  } as unknown as Socket<ClientToServerEvents, ServerToClientEvents>;

  return {
    gateway,
    hasSession,
    join,
    emit,
    client,
    getEmittedPayload: () => emittedPayload,
  };
}

describe("OverlayGateway", () => {
  afterEach(() => {
    vi.unstubAllEnvs();
  });

  it("admits a connection from an origin in the configured allowlist", async () => {
    vi.stubEnv("NODE_ENV", "test");
    vi.stubEnv("API_CORS_ORIGIN", "https://overlay.example.com");

    await expect(admitConnection("https://overlay.example.com")).resolves.toBe(true);
  });

  it("rejects a connection from an origin outside the configured allowlist", async () => {
    vi.stubEnv("NODE_ENV", "test");
    vi.stubEnv("API_CORS_ORIGIN", "https://overlay.example.com");

    await expect(admitConnection("https://attacker.example.com")).resolves.toBe(false);
  });

  it("rejects malformed origins", async () => {
    vi.stubEnv("NODE_ENV", "test");
    vi.stubEnv("API_CORS_ORIGIN", "https://overlay.example.com");

    await expect(admitConnection("not-an-origin")).resolves.toBe(false);
  });

  it("rejects connections without an Origin header", async () => {
    vi.stubEnv("NODE_ENV", "test");
    vi.stubEnv("API_CORS_ORIGIN", "https://overlay.example.com");

    await expect(admitConnection()).resolves.toBe(false);
  });

  it("admits the overlay origin from the existing development allowlist", async () => {
    vi.stubEnv("NODE_ENV", "test");
    vi.stubEnv("API_CORS_ORIGIN", "http://localhost:3000,http://localhost:5173");

    await expect(admitConnection("http://localhost:5173")).resolves.toBe(true);
  });

  it("responds to health ping with a valid acknowledgement", () => {
    const { gateway } = createGateway();

    const acknowledgement = gateway.handlePing();

    expect(healthPingAckSchema.safeParse(acknowledgement).success).toBe(true);
    expect(acknowledgement.ok).toBe(true);
  });

  it("rejects invalid join payloads", async () => {
    const { gateway, hasSession, join, emit, client } = createGateway();

    const acknowledgement = await gateway.handleJoin(client, {
      sessionId: "   ",
    });

    expect(overlayJoinAckSchema.safeParse(acknowledgement).success).toBe(true);
    expect(acknowledgement).toEqual({
      ok: false,
      error: "INVALID_PAYLOAD",
    });

    expect(hasSession).not.toHaveBeenCalled();
    expect(join).not.toHaveBeenCalled();
    expect(emit).not.toHaveBeenCalled();
  });

  it("rejects joins to sessions that do not exist", async () => {
    const { gateway, hasSession, join, emit, client } = createGateway(false);

    const acknowledgement = await gateway.handleJoin(client, {
      sessionId: "session-123",
    });

    expect(overlayJoinAckSchema.safeParse(acknowledgement).success).toBe(true);
    expect(acknowledgement).toEqual({
      ok: false,
      error: "SESSION_NOT_FOUND",
    });

    expect(hasSession).toHaveBeenCalledWith("session-123");
    expect(join).not.toHaveBeenCalled();
    expect(emit).not.toHaveBeenCalled();
  });

  it("joins an existing session and emits a valid heartbeat", async () => {
    const { gateway, hasSession, join, emit, client, getEmittedPayload } = createGateway(true);

    const acknowledgement = await gateway.handleJoin(client, {
      sessionId: " session-123 ",
    });

    expect(overlayJoinAckSchema.safeParse(acknowledgement).success).toBe(true);
    expect(acknowledgement).toEqual({
      ok: true,
      sessionId: "session-123",
    });

    expect(hasSession).toHaveBeenCalledWith("session-123");
    expect(join).toHaveBeenCalledWith("session-123");

    expect(emit).toHaveBeenCalledWith(
      "session:heartbeat",
      expect.objectContaining({
        sessionId: "session-123",
      }),
    );

    expect(sessionHeartbeatPayloadSchema.safeParse(getEmittedPayload()).success).toBe(true);
  });
});
