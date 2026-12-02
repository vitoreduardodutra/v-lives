import { afterEach, describe, expect, it, vi } from "vitest";
import { getCurrentUser, login, logout, register } from "./auth.js";
import { ApiHttpError, ApiResponseValidationError } from "./errors.js";

const user = {
  id: "user-123",
  email: "vitor@example.com",
  name: "Vitor",
  role: "USER" as const,
};

function mockJsonResponse(data: unknown, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: { "Content-Type": "application/json" },
  });
}

afterEach(() => {
  vi.unstubAllGlobals();
});

describe("@vlives/web authentication services", () => {
  it("registers a user and sends the expected payload", async () => {
    const fetchMock = vi.fn().mockResolvedValue(mockJsonResponse({ user }));

    vi.stubGlobal("fetch", fetchMock);

    await expect(
      register({
        name: "Vitor",
        email: "vitor@example.com",
        password: "secure-password-123",
      }),
    ).resolves.toEqual(user);

    expect(fetchMock).toHaveBeenCalledWith(
      "http://localhost:3002/auth/register",
      expect.objectContaining({
        method: "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: "Vitor",
          email: "vitor@example.com",
          password: "secure-password-123",
        }),
      }),
    );
  });

  it("logs in and sends the expected credentials", async () => {
    const fetchMock = vi.fn().mockResolvedValue(mockJsonResponse({ user }));

    vi.stubGlobal("fetch", fetchMock);

    await expect(
      login({
        email: "vitor@example.com",
        password: "secure-password",
      }),
    ).resolves.toEqual(user);

    expect(fetchMock).toHaveBeenCalledWith(
      "http://localhost:3002/auth/login",
      expect.objectContaining({
        method: "POST",
        credentials: "include",
        body: JSON.stringify({
          email: "vitor@example.com",
          password: "secure-password",
        }),
      }),
    );
  });

  it("gets the current authenticated user", async () => {
    const fetchMock = vi.fn().mockResolvedValue(mockJsonResponse({ user }));

    vi.stubGlobal("fetch", fetchMock);

    await expect(getCurrentUser()).resolves.toEqual(user);

    expect(fetchMock).toHaveBeenCalledWith(
      "http://localhost:3002/auth/me",
      expect.objectContaining({
        method: "GET",
        credentials: "include",
      }),
    );
  });

  it("logs out and sends the session cookie", async () => {
    const fetchMock = vi.fn().mockResolvedValue(mockJsonResponse({ message: "Sessão encerrada." }));

    vi.stubGlobal("fetch", fetchMock);

    await expect(logout()).resolves.toBeUndefined();

    expect(fetchMock).toHaveBeenCalledWith(
      "http://localhost:3002/auth/logout",
      expect.objectContaining({
        method: "POST",
        credentials: "include",
      }),
    );
  });

  it("rejects invalid registration data before making a request", async () => {
    const fetchMock = vi.fn();

    vi.stubGlobal("fetch", fetchMock);

    await expect(
      register({
        name: "V",
        email: "invalid-email",
        password: "short",
      }),
    ).rejects.toMatchObject({
      name: "ZodError",
    });

    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("rejects invalid login data before making a request", async () => {
    const fetchMock = vi.fn();

    vi.stubGlobal("fetch", fetchMock);

    await expect(
      login({
        email: "invalid-email",
        password: "",
      }),
    ).rejects.toMatchObject({
      name: "ZodError",
    });

    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("throws an HTTP error when login credentials are rejected", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue(mockJsonResponse({ message: "E-mail ou senha inválidos." }, 401)),
    );

    await expect(
      login({
        email: "vitor@example.com",
        password: "wrong-password",
      }),
    ).rejects.toBeInstanceOf(ApiHttpError);
  });

  it("rejects an unexpected user response", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue(
        mockJsonResponse({
          user: {
            id: "user-123",
            email: "invalid-email",
            name: null,
            role: "UNKNOWN",
          },
        }),
      ),
    );

    await expect(getCurrentUser()).rejects.toBeInstanceOf(ApiResponseValidationError);
  });
});
