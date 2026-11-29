import type { StreamEventListener, TikTokConnectionState, TikTokProvider } from "../contracts.js";

/**
 * Estrutura inicial reservada para integração futura com `tiktok-live-connector`.
 * Fase 0: não realiza conexão real com o TikTok.
 */
export class TikTokLiveConnectorProvider implements TikTokProvider {
  readonly providerType = "tiktok-live-connector" as const;
  private state: TikTokConnectionState = "disconnected";

  getState(): TikTokConnectionState {
    return this.state;
  }

  connect(_uniqueId: string): Promise<void> {
    this.state = "error";
    return Promise.reject(new Error("TikTokLiveConnectorProvider is scheduled for a later phase."));
  }

  disconnect(): Promise<void> {
    this.state = "disconnected";
    return Promise.resolve();
  }

  onEvent(_listener: StreamEventListener): () => void {
    return () => {};
  }
}
