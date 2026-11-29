import type { TikTokProvider, TikTokProviderType } from "./contracts.js";
import { EulerStreamProvider } from "./providers/euler-stream.provider.js";
import { MockTikTokProvider } from "./providers/mock-tiktok.provider.js";
import { TikTokLiveConnectorProvider } from "./providers/tiktok-live-connector.provider.js";

export function createTikTokProvider(providerType: TikTokProviderType): TikTokProvider {
  switch (providerType) {
    case "mock":
      return new MockTikTokProvider();
    case "tiktok-live-connector":
      return new TikTokLiveConnectorProvider();
    case "eulerstream":
      return new EulerStreamProvider();
  }
}
