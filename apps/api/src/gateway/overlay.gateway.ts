import {
  ConnectedSocket,
  MessageBody,
  SubscribeMessage,
  WebSocketGateway,
  WebSocketServer,
} from "@nestjs/websockets";
import {
  overlayJoinPayloadSchema,
  SOCKET_NAMESPACES,
  type ClientToServerEvents,
  type HealthPingAck,
  type OverlayJoinAck,
  type ServerToClientEvents,
} from "@vlives/game-contracts";
import type { Server, Socket } from "socket.io";
import { SessionService } from "../sessions/session.service.js";

@WebSocketGateway({
  namespace: SOCKET_NAMESPACES.overlay,
  cors: {
    origin: ["http://localhost:3000", "http://localhost:5173"],
  },
})
export class OverlayGateway {
  @WebSocketServer()
  server!: Server<ClientToServerEvents, ServerToClientEvents>;

  constructor(private readonly sessions: SessionService) {}

  @SubscribeMessage("health:ping")
  handlePing(): HealthPingAck {
    return {
      ok: true,
      serverTime: new Date().toISOString(),
    };
  }

  @SubscribeMessage("overlay:join")
  async handleJoin(
    @ConnectedSocket() client: Socket<ClientToServerEvents, ServerToClientEvents>,
    @MessageBody() rawPayload: unknown,
  ): Promise<OverlayJoinAck> {
    const parsed = overlayJoinPayloadSchema.safeParse(rawPayload);

    if (!parsed.success) {
      return { ok: false, error: "INVALID_PAYLOAD" };
    }

    const { sessionId } = parsed.data;

    if (!this.sessions.hasSession(sessionId)) {
      return { ok: false, error: "SESSION_NOT_FOUND" };
    }

    await client.join(sessionId);

    client.emit("session:heartbeat", {
      sessionId,
      serverTime: new Date().toISOString(),
    });

    return { ok: true, sessionId };
  }
}
