import { createInterface } from "node:readline/promises";
import { stdin, stdout } from "node:process";
import { resolve } from "node:path";
import { config } from "dotenv";
import * as argon2 from "argon2";
import { z } from "zod";
import { PrismaService } from "../database/prisma.service.js";

config({ path: resolve(process.cwd(), "../../.env") });

const inputSchema = z.object({
  name: z.string().trim().min(2).max(80),
  email: z.string().trim().email().max(254),
  password: z.string().min(12).max(128),
});

async function readHidden(prompt: string): Promise<string> {
  if (!stdin.isTTY || typeof stdin.setRawMode !== "function") {
    throw new Error("Execute este comando em um terminal interativo.");
  }

  stdout.write(prompt);
  stdin.setEncoding("utf8");
  stdin.setRawMode(true);
  stdin.resume();

  return new Promise((resolvePromise, rejectPromise) => {
    let value = "";
    let finished = false;

    const cleanup = () => {
      stdin.removeListener("data", onData);
      stdin.setRawMode(false);
      stdin.pause();
      stdout.write("\n");
    };

    const onData = (chunk: string) => {
      for (const character of chunk) {
        if (character === "\u0003") {
          finished = true;
          cleanup();
          rejectPromise(new Error("Operação cancelada."));
          return;
        }

        if (character === "\r" || character === "\n") {
          if (finished) return;
          finished = true;
          cleanup();
          resolvePromise(value);
          return;
        }

        if (character === "\u007f" || character === "\b") {
          value = value.slice(0, -1);
          continue;
        }

        if (character >= " ") {
          value += character;
        }
      }
    };

    stdin.on("data", onData);
  });
}

async function main(): Promise<void> {
  if (!process.env.DATABASE_URL) {
    throw new Error("DATABASE_URL não foi encontrada no .env da raiz.");
  }

  const terminal = createInterface({ input: stdin, output: stdout });

  let name: string;
  let email: string;

  try {
    stdout.write("\n=== Bootstrap do primeiro administrador V-Lives ===\n\n");
    name = await terminal.question("Nome do administrador: ");
    email = await terminal.question("E-mail do administrador: ");
  } finally {
    terminal.close();
  }

  const password = await readHidden("Senha (mínimo 12 caracteres): ");
  const confirmation = await readHidden("Confirme a senha: ");

  if (password !== confirmation) {
    throw new Error("As senhas não coincidem.");
  }

  const parsed = inputSchema.safeParse({
    name,
    email,
    password,
  });

  if (!parsed.success) {
    const messages = parsed.error.issues.map((issue) => issue.message);
    throw new Error(`Dados inválidos: ${messages.join("; ")}`);
  }

  const normalizedEmail = parsed.data.email.toLowerCase();
  const passwordHash = await argon2.hash(parsed.data.password, {
    type: argon2.argon2id,
  });

  const prisma = new PrismaService();

  try {
    await prisma.$connect();

    const admin = await prisma.$transaction(async (tx) => {
      // Impede que dois bootstraps concorrentes criem administradores.
      await tx.$queryRaw`SELECT 1 AS locked FROM pg_advisory_xact_lock(741852963)`;

      const existingAdmin = await tx.user.findFirst({
        where: { role: "ADMIN" },
        select: { id: true },
      });

      if (existingAdmin) {
        throw new Error("Já existe um administrador. Bootstrap recusado.");
      }

      const user = await tx.user.create({
        data: {
          name: parsed.data.name,
          email: normalizedEmail,
          role: "ADMIN",
        },
      });

      await tx.account.create({
        data: {
          userId: user.id,
          provider: "credentials",
          providerAccountId: user.id,
          passwordHash,
        },
      });

      return {
        id: user.id,
        email: user.email,
        name: user.name,
        role: user.role,
      };
    });

    stdout.write("\nAdministrador criado com sucesso!\n");
    stdout.write(`Nome: ${admin.name}\n`);
    stdout.write(`E-mail: ${admin.email}\n`);
    stdout.write(`Perfil: ${admin.role}\n`);
    stdout.write("\nAgora você pode entrar pelo fluxo normal de login.\n");
  } finally {
    await prisma.$disconnect();
  }
}

main().catch((error: unknown) => {
  const message = error instanceof Error ? error.message : "Erro inesperado.";
  console.error(`\nFalha no bootstrap: ${message}`);
  process.exitCode = 1;
});
