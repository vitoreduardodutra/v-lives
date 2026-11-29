import { z } from "zod";
import { gameSessionSnapshotSchema, type GameSessionSnapshot } from "./session.js";

export const SOCKET_NAMESPACES = {
  overlay: "/overlay",
  admin: "/admin",
} as const;

export const overlayJoinPayloadSchema = z.object({
  sessionId: z.string().trim().min(1),
});
export type OverlayJoinPayload = z.infer<typeof overlayJoinPayloadSchema>;

export const overlayJoinAckSchema = z.discriminatedUnion("ok", [
  z.object({
    ok: z.literal(true),
    sessionId: z.string().min(1),
  }),
  z.object({
    ok: z.literal(false),
    error: z.enum(["INVALID_PAYLOAD", "SESSION_NOT_FOUND"]),
  }),
]);
export type OverlayJoinAck = z.infer<typeof overlayJoinAckSchema>;

export const sessionHeartbeatPayloadSchema = z.object({
  sessionId: z.string().min(1),
  serverTime: z.string().datetime(),
});
export type SessionHeartbeatPayload = z.infer<typeof sessionHeartbeatPayloadSchema>;

export const healthPingAckSchema = z.object({
  ok: z.literal(true),
  serverTime: z.string().datetime(),
});
export type HealthPingAck = z.infer<typeof healthPingAckSchema>;

export interface ClientToServerEvents {
  "overlay:join": (
    payload: OverlayJoinPayload,
    callback: (ack: OverlayJoinAck) => void,
  ) => void;
  "health:ping": (callback: (ack: HealthPingAck) => void) => void;
}

export interface ServerToClientEvents {
  "session:state": (snapshot: GameSessionSnapshot) => void;
  "session:heartbeat": (payload: SessionHeartbeatPayload) => void;
}

export { gameSessionSnapshotSchema };
