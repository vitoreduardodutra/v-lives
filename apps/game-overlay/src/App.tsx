import { useEffect, useState } from "react";
import { SOCKET_NAMESPACES } from "@vlives/game-contracts";
import { APP_NAME, getOverlayEnv } from "./config/env";
import { PhaserStage } from "./game/PhaserStage";
import {
  createOverlaySocket,
  joinOverlaySession,
  onSessionHeartbeat,
  pingOverlay,
} from "./socket/socket-client";

export function App() {
  const env = getOverlayEnv();

  const [connectionStatus, setConnectionStatus] = useState("connecting");
  const [pingStatus, setPingStatus] = useState("pending");
  const [sessionStatus, setSessionStatus] = useState("waiting");

  useEffect(() => {
    const socket = createOverlaySocket(env.VITE_WS_URL);
    let mounted = true;

    const unsubscribeHeartbeat = onSessionHeartbeat(socket, (payload) => {
      if (mounted) {
        setSessionStatus(`received: ${payload.sessionId}`);
      }
    });

    const handleConnect = () => {
      setConnectionStatus("connected");
      setPingStatus("pending");
      setSessionStatus("joining");

      void pingOverlay(socket)
        .then(() => {
          if (mounted) {
            setPingStatus("ok");
          }
        })
        .catch(() => {
          if (mounted) {
            setPingStatus("error");
          }
        });

      void joinOverlaySession(socket, "phase-0-demo")
        .then((ack) => {
          if (!mounted) return;

          setSessionStatus(
            ack.ok ? `received: ${ack.sessionId}` : `error: ${ack.error}`,
          );
        })
        .catch(() => {
          if (mounted) {
            setSessionStatus("error");
          }
        });
    };

    const handleDisconnect = () => {
      if (mounted) {
        setConnectionStatus("disconnected");
        setPingStatus("pending");
        setSessionStatus("waiting");
      }
    };

    const handleConnectError = () => {
      if (mounted) {
        setConnectionStatus("error");
      }
    };

    socket.on("connect", handleConnect);
    socket.on("disconnect", handleDisconnect);
    socket.on("connect_error", handleConnectError);

    socket.connect();

    return () => {
      mounted = false;

      socket.off("connect", handleConnect);
      socket.off("disconnect", handleDisconnect);
      socket.off("connect_error", handleConnectError);

      unsubscribeHeartbeat();
      socket.disconnect();
    };
  }, [env.VITE_WS_URL]);

  return (
    <main
      style={{
        minHeight: "100vh",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        gap: "16px",
        padding: "24px",
      }}
    >
      <header style={{ textAlign: "center" }}>
        <h1 style={{ margin: 0, fontSize: "1.5rem" }}>
          {APP_NAME} — Game Overlay
        </h1>

        <p style={{ margin: "6px 0 0", color: "#a1a1aa", fontSize: "0.875rem" }}>
          Namespace previsto: <code>{SOCKET_NAMESPACES.overlay}</code> •
          Servidor: <code>{env.VITE_WS_URL}</code>
        </p>
      </header>

      <section
        aria-label="WebSocket connection status"
        style={{
          display: "flex",
          flexDirection: "column",
          gap: "6px",
          fontSize: "0.875rem",
        }}
      >
        <p style={{ margin: 0 }}>
          WebSocket: <strong data-testid="socket-status">{connectionStatus}</strong>
        </p>

        <p style={{ margin: 0 }}>
          Health ping: <strong data-testid="socket-ping-status">{pingStatus}</strong>
        </p>

        <p style={{ margin: 0 }}>
          Session: <strong data-testid="session-status">{sessionStatus}</strong>
        </p>
      </section>

      <PhaserStage />
    </main>
  );
}
