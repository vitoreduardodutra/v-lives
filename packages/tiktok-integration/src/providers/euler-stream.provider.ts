import type { StreamEventListener, TikTokConnectionState, TikTokProvider } from "../contracts.js";

/**
 * Estrutura inicial reservada para integração futura via EulerStream.
 * Fase 0: não realiza conexão real nem utiliza credenciais externas.
 */
export class EulerStreamProvider implements TikTokProvider {
  readonly providerType = "eulerstream" as const;
  private state: TikTokConnectionState = "disconnected";

  getState(): TikTokConnectionState {
    return this.state;
  }

  connect(_uniqueId: string): Promise<void> {
    this.state = "error";
    return Promise.reject(new Error("EulerStreamProvider is scheduled for a later phase."));
  }

  disconnect(): Promise<void> {
    this.state = "disconnected";
    return Promise.resolve();
  }

  onEvent(_listener: StreamEventListener): () => void {
    return () => {};
  }
}
