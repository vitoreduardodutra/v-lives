import { z } from "zod";

export const apiHealthResponseSchema = z.object({
  status: z.literal("ok"),
  app: z.string(),
  service: z.string(),
  timestamp: z.string(),
  uptimeSeconds: z.number().int().nonnegative(),
  environment: z.string(),
  databaseConfigured: z.boolean(),
  websocketNamespace: z.string(),
});

export type ApiHealthResponse = z.infer<typeof apiHealthResponseSchema>;

export const authUserSchema = z.object({
  id: z.string(),
  email: z.string().email(),
  name: z.string().nullable(),
  role: z.enum(["ADMIN", "USER"]),
});

export const authUserResponseSchema = z.object({
  user: authUserSchema,
});

export const authLogoutResponseSchema = z.object({
  message: z.string(),
});

export const registerRequestSchema = z.object({
  name: z.string().trim().min(2).max(80).optional(),
  email: z.string().trim().email().max(254),
  password: z.string().min(12).max(128),
});

export const loginRequestSchema = z.object({
  email: z.string().trim().email().max(254),
  password: z.string().min(1).max(128),
});

export type AuthUser = z.infer<typeof authUserSchema>;
export type RegisterInput = z.input<typeof registerRequestSchema>;
export type LoginInput = z.input<typeof loginRequestSchema>;
