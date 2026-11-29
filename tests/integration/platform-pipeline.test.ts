import type { GameSessionSnapshot, NormalizedStreamEvent } from "@vlives/game-contracts";
import { GameEngineRunner, GameRegistry, type IGameModule } from "@vlives/game-engine";
import { createTikTokProvider, MockTikTokProvider } from "@vlives/tiktok-integration";
import { describe, expect, it } from "vitest";

const integrationStubGame: IGameModule<{ eventsCount: number }> = {
  metadata: {
    id: "musical-chairs",
    displayName: "Integration Stub",
    minPlayers: 1,
    maxPlayers: 10,
  },
  initialize: () => ({ eventsCount: 0 }),
  handleInteraction: (state, _event: NormalizedStreamEvent) => ({
    eventsCount: state.eventsCount + 1,
  }),
  getSnapshot: (state, context): GameSessionSnapshot => ({
    sessionId: context.sessionId,
    gameType: "musical-chairs",
    status: "IDLE",
    playerCount: state.eventsCount,
    round: 1,
    updatedAt: context.now().toISOString(),
  }),
};

describe("V-Lives cross-package integration", () => {
  it("routes simulated TikTok events into GameEngineRunner", async () => {
    const registry = new GameRegistry();
    registry.register(integrationStubGame);

    const module = registry.get("musical-chairs");
    const runner = new GameEngineRunner(module, {
      sessionId: "integration-session-1",
      now: () => new Date("2026-11-29T00:00:00.000Z"),
    });

    runner.openLobby();
    runner.start();

    const provider = createTikTokProvider("mock");
    expect(provider).toBeInstanceOf(MockTikTokProvider);

    const unsubscribe = provider.onEvent((event) => {
      runner.dispatch(event);
    });

    await provider.connect("vlives_integration");
    (provider as MockTikTokProvider).emitSimulatedEvent({
      kind: "gift",
      viewer: {
        viewerId: "viewer-int-1",
        username: "integration_viewer",
        displayName: "Integration Viewer",
      },
      giftId: "rose",
      giftName: "Rose",
      repeatCount: 1,
      diamondValue: 1,
      timestamp: "2026-11-29T00:00:00.000Z",
    });

    expect(runner.snapshot()).toEqual({
      sessionId: "integration-session-1",
      gameType: "musical-chairs",
      status: "RUNNING",
      playerCount: 1,
      round: 1,
      updatedAt: "2026-11-29T00:00:00.000Z",
    });

    unsubscribe();
    await provider.disconnect();
  });
});
