import { parseEnv } from "@vlives/shared";
import { z } from "zod";

export const apiEnvSchema = z
  .object({
    NODE_ENV: z.enum(["development", "test", "production"]).default("development"),
    API_PORT: z.coerce.number().int().min(1).max(65535).default(3001),
    API_CORS_ORIGIN: z.string().default("http://localhost:3000,http://localhost:5173"),
    DATABASE_URL: z.string().optional(),
    SESSION_SECRET: z
      .string()
      .regex(/^[a-fA-F0-9]{64}$/, "SESSION_SECRET deve conter 64 caracteres hexadecimais.")
      .optional(),
  })
  .superRefine((env, ctx) => {
    if (env.NODE_ENV !== "test" && !env.SESSION_SECRET) {
      ctx.addIssue({
        code: "custom",
        path: ["SESSION_SECRET"],
        message: "SESSION_SECRET é obrigatório fora do ambiente de testes.",
      });
    }
  });

export type ApiEnv = z.infer<typeof apiEnvSchema>;

export function loadApiEnv(rawEnv: Record<string, string | undefined> = process.env): ApiEnv {
  return parseEnv(apiEnvSchema, rawEnv);
}