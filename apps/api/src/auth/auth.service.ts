import {
  BadRequestException,
  ConflictException,
  Injectable,
  UnauthorizedException,
} from "@nestjs/common";
import * as argon2 from "argon2";
import { SignJWT, jwtVerify } from "jose";
import { z } from "zod";
import { PrismaService } from "../database/prisma.service.js";
import { loadApiEnv } from "../config/env.js";
import {
  SESSION_MAX_AGE_MS,
  type AuthenticatedUser,
} from "./auth.types.js";

const registerSchema = z.object({
  name: z.string().trim().min(2).max(80).optional(),
  email: z.string().trim().email().max(254),
  password: z.string().min(12).max(128),
});

const loginSchema = z.object({
  email: z.string().trim().email().max(254),
  password: z.string().min(1).max(128),
});

function validateInput<T>(
  schema: z.ZodType<T>,
  input: unknown,
): T {
  const result = schema.safeParse(input);

  if (!result.success) {
    throw new BadRequestException({
      message: "Dados inválidos.",
      errors: result.error.issues.map((issue) => ({
        field: issue.path.join("."),
        message: issue.message,
      })),
    });
  }

  return result.data;
}

@Injectable()
export class AuthService {
  private readonly secret: Uint8Array;

  constructor(private readonly prisma: PrismaService) {
    const env = loadApiEnv();
    this.secret = Buffer.from(env.SESSION_SECRET!, "hex");
  }

  async register(input: unknown): Promise<{
    user: AuthenticatedUser;
    token: string;
  }> {
    const data = validateInput(registerSchema, input);
    const email = data.email.toLowerCase();
    const passwordHash = await argon2.hash(data.password, {
      type: argon2.argon2id,
    });

    try {
      const result = await this.prisma.$transaction(async (tx) => {
        const user = await tx.user.create({
          data: {
            email,
            name: data.name || null,
            role: "USER",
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

        const expiresAt = new Date(Date.now() + SESSION_MAX_AGE_MS);

        const session = await tx.session.create({
          data: {
            userId: user.id,
            expiresAt,
          },
          select: {
            id: true,
          },
        });

        const token = await this.signSessionToken(
          user.id,
          session.id,
          expiresAt,
        );

        return { user, token };
      });

      const publicUser: AuthenticatedUser = {
        id: result.user.id,
        email: result.user.email,
        name: result.user.name,
        role: result.user.role,
      };

      return {
        user: publicUser,
        token: result.token,
      };
    } catch (error: unknown) {
      if (
        typeof error === "object" &&
        error !== null &&
        "code" in error &&
        error.code === "P2002"
      ) {
        throw new ConflictException("Este e-mail j? est? cadastrado.");
      }

      throw error;
    }
  }

  async login(input: unknown): Promise<{
    user: AuthenticatedUser;
    token: string;
  }> {
    const data = validateInput(loginSchema, input);
    const email = data.email.toLowerCase();

    const user = await this.prisma.user.findUnique({
      where: { email },
    });

    if (!user) {
      throw new UnauthorizedException("E-mail ou senha inválidos.");
    }

    const account = await this.prisma.account.findFirst({
      where: {
        userId: user.id,
        provider: "credentials",
      },
    });

    if (!account?.passwordHash) {
      throw new UnauthorizedException("E-mail ou senha inválidos.");
    }

    const passwordMatches = await argon2.verify(
      account.passwordHash,
      data.password,
    );

    if (!passwordMatches) {
      throw new UnauthorizedException("E-mail ou senha inválidos.");
    }

    return {
      user: {
        id: user.id,
        email: user.email,
        name: user.name,
        role: user.role,
      },
      token: await this.createSessionToken(user.id),
    };
  }

  async getSessionUser(token: string): Promise<AuthenticatedUser | null> {
    let subject: string;
    let sessionId: string;

    try {
      const result = await jwtVerify(token, this.secret, {
        algorithms: ["HS256"],
      });

      if (
        typeof result.payload.sub !== "string" ||
        typeof result.payload.jti !== "string"
      ) {
        return null;
      }

      subject = result.payload.sub;
      sessionId = result.payload.jti;
    } catch {
      return null;
    }

    const session = await this.prisma.session.findFirst({
      where: {
        id: sessionId,
        userId: subject,
        revokedAt: null,
        expiresAt: { gt: new Date() },
      },
      select: {
        user: {
          select: {
            id: true,
            email: true,
            name: true,
            role: true,
          },
        },
      },
    });

    return session?.user ?? null;
  }

  async revokeSession(token: string | undefined): Promise<void> {
    if (!token) {
      return;
    }

    try {
      const result = await jwtVerify(token, this.secret, {
        algorithms: ["HS256"],
      });

      const sessionId = result.payload.jti;

      if (typeof sessionId !== "string") {
        return;
      }

      await this.prisma.session.updateMany({
        where: {
          id: sessionId,
          revokedAt: null,
        },
        data: {
          revokedAt: new Date(),
        },
      });
    } catch {
      // Tokens inválidos ou expirados não impedem a limpeza do cookie.
    }
  }

  private async createSessionToken(userId: string): Promise<string> {
    const expiresAt = new Date(Date.now() + SESSION_MAX_AGE_MS);

    const session = await this.prisma.session.create({
      data: {
        userId,
        expiresAt,
      },
      select: {
        id: true,
      },
    });

    return this.signSessionToken(userId, session.id, expiresAt);
  }

  private async signSessionToken(
    userId: string,
    sessionId: string,
    expiresAt: Date,
  ): Promise<string> {
    return new SignJWT({})
      .setProtectedHeader({ alg: "HS256" })
      .setSubject(userId)
      .setJti(sessionId)
      .setIssuedAt()
      .setExpirationTime(Math.floor(expiresAt.getTime() / 1000))
      .sign(this.secret);
  }
}
