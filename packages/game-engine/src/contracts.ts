import type { GameSessionSnapshot, GameType, NormalizedStreamEvent } from "@vlives/game-contracts";

export interface GameModuleMetadata {
  readonly id: GameType;
  readonly displayName: string;
  readonly minPlayers: number;
  readonly maxPlayers: number;
}

export interface GameModuleContext {
  readonly sessionId: string;
  readonly now: () => Date;
}

/**
 * Contrato independente de jogo para o motor da V-Lives.
 * Novos jogos devem implementar esta interface sem acoplamento com transporte ou UI.
 */
export interface IGameModule<TState = unknown> {
  readonly metadata: GameModuleMetadata;
  initialize(context: GameModuleContext): TState;
  handleInteraction(state: TState, event: NormalizedStreamEvent): TState;
  getSnapshot(state: TState, context: GameModuleContext): GameSessionSnapshot;
}
