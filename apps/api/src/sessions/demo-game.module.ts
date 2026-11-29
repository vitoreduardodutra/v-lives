import type {
  GameSessionSnapshot,
  NormalizedStreamEvent,
} from "@vlives/game-contracts";
import type {
  GameModuleContext,
  IGameModule,
} from "@vlives/game-engine";

interface DemoGameState {
  playerCount: number;
  round: number;
  updatedAt: string;
}

export const demoGameModule: IGameModule<DemoGameState> = {
  metadata: {
    id: "musical-chairs",
    displayName: "Dança das Cadeiras - Demonstração",
    minPlayers: 2,
    maxPlayers: 20,
  },

  initialize(context: GameModuleContext): DemoGameState {
    return {
      playerCount: 0,
      round: 0,
      updatedAt: context.now().toISOString(),
    };
  },

  handleInteraction(
    state: DemoGameState,
    event: NormalizedStreamEvent,
  ): DemoGameState {
    return {
      ...state,
      updatedAt: event.timestamp,
    };
  },

  getSnapshot(
    state: DemoGameState,
    context: GameModuleContext,
  ): GameSessionSnapshot {
    return {
      sessionId: context.sessionId,
      gameType: "musical-chairs",
      status: "IDLE",
      playerCount: state.playerCount,
      round: state.round,
      updatedAt: state.updatedAt,
    };
  },
};
