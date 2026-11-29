import type { GameSessionSnapshot, NormalizedStreamEvent } from "@vlives/game-contracts";
import { describe, expect, it } from "vitest";
import { GameEngineRunner, GameRegistry, type IGameModule } from "./index.js";

const stubGameModule: IGameModule<{ count: number }> = {
  metadata: {
    id: "musical-chairs",
    displayName: "Stub Game",
    minPlayers: 2,
    maxPlayers: 20,
  },
  initialize: () => ({ count: 0 }),
  handleInteraction: (state, _event: NormalizedStreamEvent) => ({ count: state.count + 1 }),
  getSnapshot: (state, context): GameSessionSnapshot => ({
    sessionId: context.sessionId,
    gameType: "musical-chairs",
    status: "IDLE",
    playerCount: state.count,
    round: 0,
    updatedAt: context.now().toISOString(),
  }),
};

describe("@vlives/game-engine", () => {
  it("registers game modules and prevents duplicates", () => {
    const registry = new GameRegistry();
    registry.register(stubGameModule);

    expect(registry.list()).toHaveLength(1);
    expect(() => registry.register(stubGameModule)).toThrow(/already registered/);
  });

  it("manages lifecycle transitions and dispatches events", () => {
    const runner = new GameEngineRunner(stubGameModule, {
      sessionId: "sess-1",
      now: () => new Date("2026-11-29T00:00:00.000Z"),
    });

    expect(runner.getStatus()).toBe("IDLE");
    runner.openLobby();
    expect(runner.getStatus()).toBe("LOBBY");
    runner.start();
    expect(runner.getStatus()).toBe("RUNNING");

    runner.dispatch({
      kind: "follow",
      viewer: { viewerId: "v-1", username: "tester", displayName: "Tester" },
      timestamp: "2026-11-29T00:00:00.000Z",
    });

    expect(runner.snapshot().playerCount).toBe(1);
    runner.finish();
    expect(runner.getStatus()).toBe("FINISHED");
  });
});
