import { Injectable } from "@nestjs/common";
import type {
  GameSessionSnapshot,
  GameType,
} from "@vlives/game-contracts";
import {
  GameEngineRunner,
  GameRegistry,
} from "@vlives/game-engine";
import { demoGameModule } from "./demo-game.module.js";

@Injectable()
export class SessionService {
  private readonly registry = new GameRegistry();
  private readonly sessions = new Map<string, GameEngineRunner>();

  constructor() {
    this.registry.register(demoGameModule);
    this.createSession("phase-0-demo", "musical-chairs");
  }

  createSession(
    sessionId: string,
    gameType: GameType,
  ): GameSessionSnapshot {
    if (!sessionId.trim()) {
      throw new Error("Session ID cannot be empty.");
    }

    if (this.sessions.has(sessionId)) {
      throw new Error(`Session "${sessionId}" already exists.`);
    }

    const gameModule = this.registry.get(gameType);
    const runner = new GameEngineRunner(gameModule, {
      sessionId,
      now: () => new Date(),
    });

    this.sessions.set(sessionId, runner);

    return runner.snapshot();
  }

  getSnapshot(sessionId: string): GameSessionSnapshot | null {
    const runner = this.sessions.get(sessionId);

    return runner ? runner.snapshot() : null;
  }

  hasSession(sessionId: string): boolean {
    return this.sessions.has(sessionId);
  }
}
