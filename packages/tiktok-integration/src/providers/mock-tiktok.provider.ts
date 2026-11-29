import type { NormalizedStreamEvent } from "@vlives/game-contracts";
import type { StreamEventListener, TikTokConnectionState, TikTokProvider } from "../contracts.js";

/**
 * Provider simulado para desenvolvimento local e testes automatizados offline.
 */
export class MockTikTokProvider implements TikTokProvider {
  readonly providerType = "mock" as const;
  private state: TikTokConnectionState = "disconnected";
  private readonly listeners = new Set<StreamEventListener>();
  private connectedHandle: string | null = null;

  getState(): TikTokConnectionState {
    return this.state;
  }

  getConnectedHandle(): string | null {
    return this.connectedHandle;
  }

  connect(uniqueId: string): Promise<void> {
    const trimmed = uniqueId.trim();
    if (!trimmed) {
      this.state = "error";
      return Promise.reject(new Error("TikTok uniqueId must not be empty."));
    }

    this.connectedHandle = trimmed;
    this.state = "connected";
    return Promise.resolve();
  }

  disconnect(): Promise<void> {
    this.connectedHandle = null;
    this.state = "disconnected";
    return Promise.resolve();
  }

  onEvent(listener: StreamEventListener): () => void {
    this.listeners.add(listener);
    return () => {
      this.listeners.delete(listener);
    };
  }

  emitSimulatedEvent(event: NormalizedStreamEvent): void {
    if (this.state !== "connected") {
      throw new Error("Cannot emit simulated event while disconnected.");
    }

    for (const listener of this.listeners) {
      listener(event);
    }
  }
}
