import { z } from "zod";

export const gameTypeSchema = z.enum(["musical-chairs"]);
export type GameType = z.infer<typeof gameTypeSchema>;

export const gameSessionStatusSchema = z.enum([
  "IDLE",
  "LOBBY",
  "RUNNING",
  "PAUSED",
  "FINISHED",
  "CANCELLED",
]);
export type GameSessionStatus = z.infer<typeof gameSessionStatusSchema>;

export const gameSessionSnapshotSchema = z.object({
  sessionId: z.string().min(1),
  gameType: gameTypeSchema,
  status: gameSessionStatusSchema,
  playerCount: z.number().int().nonnegative(),
  round: z.number().int().nonnegative(),
  updatedAt: z.string().datetime(),
});
export type GameSessionSnapshot = z.infer<typeof gameSessionSnapshotSchema>;
