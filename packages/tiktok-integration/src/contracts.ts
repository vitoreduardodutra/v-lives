import type { NormalizedStreamEvent } from "@vlives/game-contracts";
import { z } from "zod";

export const tikTokProviderTypeSchema = z.enum(["tiktok-live-connector", "eulerstream", "mock"]);
export type TikTokProviderType = z.infer<typeof tikTokProviderTypeSchema>;

export type TikTokConnectionState = "disconnected" | "connecting" | "connected" | "error";

export interface TikTokConnectionConfig {
  uniqueId: string;
  provider: TikTokProviderType;
}

export type StreamEventListener = (event: NormalizedStreamEvent) => void;

export interface TikTokProvider {
  readonly providerType: TikTokProviderType;
  getState(): TikTokConnectionState;
  connect(uniqueId: string): Promise<void>;
  disconnect(): Promise<void>;
  onEvent(listener: StreamEventListener): () => void;
}
