import type { GameType } from "@vlives/game-contracts";
import type { IGameModule } from "./contracts.js";

/**
 * Registro desacoplado de módulos de jogo disponíveis na plataforma.
 */
export class GameRegistry {
  private readonly modules = new Map<GameType, IGameModule>();

  register(module: IGameModule): void {
    if (this.modules.has(module.metadata.id)) {
      throw new Error(`Game module "${module.metadata.id}" is already registered.`);
    }
    this.modules.set(module.metadata.id, module);
  }

  get(gameType: GameType): IGameModule {
    const found = this.modules.get(gameType);
    if (!found) {
      throw new Error(`Game module "${gameType}" is not registered.`);
    }
    return found;
  }

  list(): readonly IGameModule[] {
    return Array.from(this.modules.values());
  }
}
