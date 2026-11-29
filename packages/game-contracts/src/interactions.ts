import { z } from "zod";

export const viewerIdentitySchema = z.object({
  viewerId: z.string().min(1),
  username: z.string().min(1),
  displayName: z.string().min(1),
  avatarUrl: z.string().url().optional(),
});
export type ViewerIdentity = z.infer<typeof viewerIdentitySchema>;

export const normalizedChatEventSchema = z.object({
  kind: z.literal("chat"),
  viewer: viewerIdentitySchema,
  message: z.string(),
  timestamp: z.string().datetime(),
});
export type NormalizedChatEvent = z.infer<typeof normalizedChatEventSchema>;

export const normalizedGiftEventSchema = z.object({
  kind: z.literal("gift"),
  viewer: viewerIdentitySchema,
  giftId: z.string().min(1),
  giftName: z.string().min(1),
  repeatCount: z.number().int().positive(),
  diamondValue: z.number().int().nonnegative(),
  timestamp: z.string().datetime(),
});
export type NormalizedGiftEvent = z.infer<typeof normalizedGiftEventSchema>;

export const normalizedFollowEventSchema = z.object({
  kind: z.literal("follow"),
  viewer: viewerIdentitySchema,
  timestamp: z.string().datetime(),
});
export type NormalizedFollowEvent = z.infer<typeof normalizedFollowEventSchema>;

export const normalizedStreamEventSchema = z.discriminatedUnion("kind", [
  normalizedChatEventSchema,
  normalizedGiftEventSchema,
  normalizedFollowEventSchema,
]);
export type NormalizedStreamEvent = z.infer<typeof normalizedStreamEventSchema>;
