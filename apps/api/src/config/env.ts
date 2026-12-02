import { parseEnv } from "@vlives/shared";
import { z } from "zod";

const DEFAULT_CORS_ORIGIN = "http://localhost:3000,http://localhost:5173";

const corsOriginsSchema = z
  .string()
  .default(DEFAULT_CORS_ORIGIN)
  .transform((value, ctx) => {
    const entries = value.split(",").map((entry) => entry.trim());

    if (entries.some((entry) => !entry)) {
      ctx.addIssue({
        code: "custom",
        message: "API_CORS_ORIGIN contem uma origem vazia.",
      });

      return z.NEVER;
    }

    const origins: string[] = [];

    for (const entry of entries) {
      let parsed: URL;

      try {
        parsed = new URL(entry);
      } catch {
        ctx.addIssue({
          code: "custom",
          message: `Origem invalida em API_CORS_ORIGIN: ${entry}`,
        });

        return z.NEVER;
      }

      if (
        !["http:", "https:"].includes(parsed.protocol) ||
        parsed.username !== "" ||
        parsed.password !== "" ||
        parsed.pathname !== "/" ||
        parsed.search !== "" ||
        parsed.hash !== ""
      ) {
        ctx.addIssue({
          code: "custom",
          message: `Origem invalida em API_CORS_ORIGIN: ${entry}`,
        });

        return z.NEVER;
      }

      const origin = parsed.origin;

      if (origins.includes(origin)) {
        ctx.addIssue({
          code: "custom",
          message: `Origem duplicada em API_CORS_ORIGIN: ${origin}`,
        });

        return z.NEVER;
      }

      origins.push(origin);
    }

    return origins;
  });

export const apiEnvSchema = z
  .object({
    NODE_ENV: z.enum(["development", "test", "production"]).default("development"),
    API_PORT: z.coerce.number().int().min(1).max(65535).default(3002),
    API_CORS_ORIGIN: corsOriginsSchema,
    DATABASE_URL: z.string().trim().min(1).optional(),
    SESSION_SECRET: z
      .string()
      .regex(/^[a-fA-F0-9]{64}$/, "SESSION_SECRET deve conter 64 caracteres hexadecimais.")
      .optional(),
  })
  .superRefine((env, ctx) => {
    if (env.NODE_ENV !== "test" && !env.DATABASE_URL) {
      ctx.addIssue({
        code: "custom",
        path: ["DATABASE_URL"],
        message: "DATABASE_URL e obrigatoria fora do ambiente de testes.",
      });
    }

    if (env.NODE_ENV !== "test" && !env.SESSION_SECRET) {
      ctx.addIssue({
        code: "custom",
        path: ["SESSION_SECRET"],
        message: "SESSION_SECRET e obrigatorio fora do ambiente de testes.",
      });
    }
  });

export type ApiEnv = z.infer<typeof apiEnvSchema>;

export function loadApiEnv(rawEnv: Record<string, string | undefined> = process.env): ApiEnv {
  return parseEnv(apiEnvSchema, rawEnv);
}

export function isAllowedOrigin(
  origin: string,
  allowedOrigins: readonly string[] = loadApiEnv().API_CORS_ORIGIN,
): boolean {
  return allowedOrigins.includes(origin);
}
