import * as argon2 from "argon2";
import { SignJWT, jwtVerify } from "jose";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { loadApiEnv } from "../config/env.js";
import type { PrismaService } from "../database/prisma.service.js";
import { AuthService } from "./auth.service.js";

const SESSION_SECRET = "a".repeat(64);
const TEST_PASSWORD = "Senha_Teste_2026!Segura";

const fakeUser = {
  id: "user-test-123",
  email: "teste@vlives.example",
  name: "Usuário Teste",
  role: "USER" as const,
};

const transactionClient = {
  user: {
    create: vi.fn(),
  },
  account: {
    create: vi.fn(),
  },
  session: {
    create: vi.fn(),
  },
};

const prismaMock = {
  $transaction: vi.fn(),
  user: {
    findUnique: vi.fn(),
  },
  account: {
    findFirst: vi.fn(),
  },
  session: {
    create: vi.fn(),
    findFirst: vi.fn(),
    updateMany: vi.fn<PrismaService["session"]["updateMany"]>(),
  },
};

const prisma = prismaMock as unknown as PrismaService;

describe("AuthService", () => {
  let service: AuthService;

  beforeEach(() => {
    process.env.SESSION_SECRET = SESSION_SECRET;

    vi.clearAllMocks();

    transactionClient.user.create.mockResolvedValue(fakeUser);
    transactionClient.account.create.mockResolvedValue({});
    transactionClient.session.create.mockResolvedValue({
      id: "session-test-123",
    });
    prismaMock.$transaction.mockImplementation(
      async (callback: (tx: typeof transactionClient) => Promise<unknown>) =>
        callback(transactionClient),
    );

    prismaMock.session.create.mockResolvedValue({
      id: "session-test-123",
    });

    prismaMock.session.findFirst.mockResolvedValue({
      user: fakeUser,
    });

    prismaMock.session.updateMany.mockResolvedValue({
      count: 1,
    });

    service = new AuthService(prisma);
  });

  it("registers new users with USER role, ignoring a submitted ADMIN role", async () => {
    const result = await service.register({
      name: "Usuário Teste",
      email: "TESTE@VLIVES.EXAMPLE",
      password: TEST_PASSWORD,
      role: "ADMIN",
    });

    expect(result.user.role).toBe("USER");

    expect(transactionClient.user.create).toHaveBeenCalledWith({
      data: {
        email: "teste@vlives.example",
        name: "Usuário Teste",
        role: "USER",
      },
    });

    expect(transactionClient.session.create).toHaveBeenCalledOnce();
    expect(result.token).toBeTruthy();
  });

  it("creates a persistent session when registering", async () => {
    await service.register({
      name: "Usuário Teste",
      email: "teste@vlives.example",
      password: TEST_PASSWORD,
    });

    expect(transactionClient.session.create).toHaveBeenCalledOnce();
  });

  it("creates a new session after successful login", async () => {
    const passwordHash = await argon2.hash(TEST_PASSWORD);

    prismaMock.user.findUnique.mockResolvedValue(fakeUser);
    prismaMock.account.findFirst.mockResolvedValue({
      passwordHash,
    });

    const result = await service.login({
      email: fakeUser.email,
      password: TEST_PASSWORD,
    });

    expect(result.user.id).toBe(fakeUser.id);
    expect(prismaMock.session.create).toHaveBeenCalledOnce();
    expect(result.token).toBeTruthy();
  });

  it("rejects login with an incorrect password", async () => {
    const passwordHash = await argon2.hash(TEST_PASSWORD);

    prismaMock.user.findUnique.mockResolvedValue(fakeUser);
    prismaMock.account.findFirst.mockResolvedValue({
      passwordHash,
    });

    await expect(
      service.login({
        email: fakeUser.email,
        password: "Senha_Errada_2026!",
      }),
    ).rejects.toMatchObject({
      status: 401,
    });

    expect(prismaMock.session.create).not.toHaveBeenCalled();
  });

  it("accepts a valid, active session", async () => {
    const registration = await service.register({
      name: "Usuário Teste",
      email: fakeUser.email,
      password: TEST_PASSWORD,
    });

    const user = await service.getSessionUser(registration.token);

    expect(user).toEqual(fakeUser);
    expect(prismaMock.session.findFirst).toHaveBeenCalledOnce();
  });

  it("rejects a session that is revoked or expired", async () => {
    const registration = await service.register({
      name: "Usuário Teste",
      email: fakeUser.email,
      password: TEST_PASSWORD,
    });

    prismaMock.session.findFirst.mockResolvedValue(null);

    const user = await service.getSessionUser(registration.token);

    expect(user).toBeNull();
    expect(prismaMock.session.findFirst).toHaveBeenCalledOnce();
  });

  it("revokes the session associated with the JWT", async () => {
    const registration = await service.register({
      name: "Usuário Teste",
      email: fakeUser.email,
      password: TEST_PASSWORD,
    });

    await service.revokeSession(registration.token);

    const updateArgs = prismaMock.session.updateMany.mock.calls[0]?.[0];

    expect(updateArgs?.where).toEqual({
      id: "session-test-123",
      revokedAt: null,
    });
    expect(updateArgs?.data.revokedAt).toBeInstanceOf(Date);
  });

  it("treats an invalid token as an idempotent logout without querying Prisma", async () => {
    await expect(service.revokeSession("token-invalido")).resolves.toBeUndefined();

    expect(prismaMock.session.updateMany).not.toHaveBeenCalled();
  });

  it("does not query Prisma for an expired token", async () => {
    const now = Math.floor(Date.now() / 1000);
    const expiredToken = await new SignJWT({})
      .setProtectedHeader({ alg: "HS256" })
      .setSubject(fakeUser.id)
      .setJti("expired-session-123")
      .setIssuedAt(now - 120)
      .setExpirationTime(now - 60)
      .sign(Buffer.from(SESSION_SECRET, "hex"));

    await expect(service.revokeSession(expiredToken)).resolves.toBeUndefined();

    expect(prismaMock.session.updateMany).not.toHaveBeenCalled();
  });

  it("propagates Prisma errors while revoking a valid session", async () => {
    const registration = await service.register({
      name: "Usuário Teste",
      email: fakeUser.email,
      password: TEST_PASSWORD,
    });
    const databaseError = new Error("Database unavailable.");
    prismaMock.session.updateMany.mockRejectedValueOnce(databaseError);

    await expect(service.revokeSession(registration.token)).rejects.toBe(databaseError);
  });

  it("treats a missing or already revoked session as an idempotent logout", async () => {
    const registration = await service.register({
      name: "Usuário Teste",
      email: fakeUser.email,
      password: TEST_PASSWORD,
    });
    prismaMock.session.updateMany.mockResolvedValueOnce({ count: 0 });

    await expect(service.revokeSession(registration.token)).resolves.toBeUndefined();

    const updateArgs = prismaMock.session.updateMany.mock.calls[0]?.[0];

    expect(updateArgs?.where).toEqual({
      id: "session-test-123",
      revokedAt: null,
    });
    expect(updateArgs?.data.revokedAt).toBeInstanceOf(Date);
  });

  it("rejects a token after its session has been revoked", async () => {
    const registration = await service.register({
      name: "Usuário Teste",
      email: fakeUser.email,
      password: TEST_PASSWORD,
    });

    await service.revokeSession(registration.token);

    prismaMock.session.findFirst.mockResolvedValue(null);

    const user = await service.getSessionUser(registration.token);

    expect(user).toBeNull();
  });

  it("rejects malformed tokens without querying the database", async () => {
    const user = await service.getSessionUser("token-invalido");

    expect(user).toBeNull();
    expect(prismaMock.session.findFirst).not.toHaveBeenCalled();
  });

  it("includes the session ID as the JWT jti claim", async () => {
    const registration = await service.register({
      name: "Usuário Teste",
      email: fakeUser.email,
      password: TEST_PASSWORD,
    });

    const env = loadApiEnv();
    const secret = Buffer.from(env.SESSION_SECRET!, "hex");

    const verified = await jwtVerify(registration.token, secret, {
      algorithms: ["HS256"],
    });

    expect(verified.payload.sub).toBe(fakeUser.id);
    expect(verified.payload.jti).toBe("session-test-123");
  });
});
