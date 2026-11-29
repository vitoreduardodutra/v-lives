import type {
  GameSessionSnapshot,
  GameSessionStatus,
  NormalizedStreamEvent,
} from "@vlives/game-contracts";
import type { GameModuleContext, IGameModule } from "./contracts.js";

/**
 * Orquestrador mínimo de ciclo de vida para execução desacoplada de módulos de jogo.
 */
export class GameEngineRunner<TState = unknown> {
  private state: TState;
  private status: GameSessionStatus = "IDLE";

  constructor(
    private readonly module: IGameModule<TState>,
    private readonly context: GameModuleContext,
  ) {
    this.state = this.module.initialize(this.context);
  }

  getStatus(): GameSessionStatus {
    return this.status;
  }

  openLobby(): void {
    if (this.status !== "IDLE") {
      throw new Error(`Cannot open lobby from status "${this.status}".`);
    }
    this.status = "LOBBY";
  }

  start(): void {
    if (this.status !== "LOBBY" && this.status !== "PAUSED") {
      throw new Error(`Cannot start game from status "${this.status}".`);
    }
    this.status = "RUNNING";
  }

  pause(): void {
    if (this.status !== "RUNNING") {
      throw new Error(`Cannot pause game from status "${this.status}".`);
    }
    this.status = "PAUSED";
  }

  finish(): void {
    this.status = "FINISHED";
  }

  dispatch(event: NormalizedStreamEvent): void {
    this.state = this.module.handleInteraction(this.state, event);
  }

  snapshot(): GameSessionSnapshot {
    return {
      ...this.module.getSnapshot(this.state, this.context),
      status: this.status,
    };
  }
}
