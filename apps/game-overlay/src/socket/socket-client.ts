import { io, type Socket } from "socket.io-client";
import {
  healthPingAckSchema,
  overlayJoinAckSchema,
  overlayJoinPayloadSchema,
  sessionHeartbeatPayloadSchema,
  SOCKET_NAMESPACES,
  type ClientToServerEvents,
  type HealthPingAck,
  type OverlayJoinAck,
  type ServerToClientEvents,
  type SessionHeartbeatPayload,
} from "@vlives/game-contracts";

export type OverlaySocket = Socket<
  ServerToClientEvents,
  ClientToServerEvents
>;

export function createOverlaySocket(serverUrl: string): OverlaySocket {
  const serverOrigin = new URL(serverUrl).origin;

  return io(`${serverOrigin}${SOCKET_NAMESPACES.overlay}`, {
    autoConnect: false,
    transports: ["websocket", "polling"],
    reconnection: true,
  });
}

export function pingOverlay(
  socket: OverlaySocket,
  timeoutMs = 5000,
): Promise<HealthPingAck> {
  return new Promise((resolve, reject) => {
    const timeout = setTimeout(() => {
      reject(new Error("Overlay WebSocket ping timed out."));
    }, timeoutMs);

    socket.emit("health:ping", (ack) => {
      clearTimeout(timeout);

      const result = healthPingAckSchema.safeParse(ack);

      if (!result.success) {
        reject(new Error("Invalid WebSocket health ping response."));
        return;
      }

      resolve(result.data);
    });
  });
}

export function joinOverlaySession(
  socket: OverlaySocket,
  sessionId: string,
  timeoutMs = 5000,
): Promise<OverlayJoinAck> {
  const payload = overlayJoinPayloadSchema.parse({ sessionId });

  return new Promise((resolve, reject) => {
    const timeout = setTimeout(() => {
      reject(new Error("Overlay session join timed out."));
    }, timeoutMs);

    socket.emit("overlay:join", payload, (ack) => {
      clearTimeout(timeout);

      const result = overlayJoinAckSchema.safeParse(ack);

      if (!result.success) {
        reject(new Error("Invalid overlay session join response."));
        return;
      }

      resolve(result.data);
    });
  });
}

export function onSessionHeartbeat(
  socket: OverlaySocket,
  handler: (payload: SessionHeartbeatPayload) => void,
): () => void {
  const listener = (payload: SessionHeartbeatPayload) => {
    const result = sessionHeartbeatPayloadSchema.safeParse(payload);

    if (result.success) {
      handler(result.data);
    }
  };

  socket.on("session:heartbeat", listener);

  return () => {
    socket.off("session:heartbeat", listener);
  };
}
