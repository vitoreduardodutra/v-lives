import type { z } from "zod";

/**
 * Valida variáveis de ambiente utilizando um schema Zod e falha explicitamente
 * caso alguma variável obrigatória esteja ausente ou inválida.
 */
export function parseEnv<TSchema extends z.ZodType>(
  schema: TSchema,
  rawEnv: Record<string, string | undefined>,
): z.infer<TSchema> {
  const parsed = schema.safeParse(rawEnv);

  if (!parsed.success) {
    const issues = parsed.error.issues
      .map((issue) => `${issue.path.join(".") || "env"}: ${issue.message}`)
      .join("; ");

    throw new Error(`Invalid environment configuration: ${issues}`);
  }

  return parsed.data;
}
