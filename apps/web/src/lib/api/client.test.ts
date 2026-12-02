import { afterEach, describe, expect, it, vi } from "vitest";
import { apiRequest } from "./client.js";
import {
  ApiHttpError,
  ApiNetworkError,
  ApiResponseParseError,
  ApiResponseValidationError,
} from "./errors.js";
import { apiHealthResponseSchema } from "./schemas.js";

const healthResponse = {
  status: "ok",
  app: "V-Lives",
  service: "v-lives-api",
  timestamp: "2026-11-29T12:00:00.000Z",
  uptimeSeconds: 120,
  environment: "test",
  databaseConfigured: true,
  websocketNamespace: "/overlay",
};

afterEach(() => {
  vi.unstubAllGlobals();
});

describe("@vlives/web API client", () => {
  it("sends credentials and validates a successful response", async () => {
    const fetchMock = vi.fn().mockResolvedValue(
      new Response(JSON.stringify(healthResponse), {
        status: 200,
        headers: { "Content-Type": "application/json" },
      }),
    );

    vi.stubGlobal("fetch", fetchMock);

    const result = await apiRequest("/health", {
      schema: apiHealthResponseSchema,
      cache: "no-store",
    });

    expect(result).toEqual(healthResponse);
    expect(fetchMock).toHaveBeenCalledWith(
      "http://localhost:3002/health",
      expect.objectContaining({
        credentials: "include",
        cache: "no-store",
      }),
    );
  });

  it("throws a typed error when the API returns an HTTP error", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue(
        new Response(JSON.stringify({ message: "Não autorizado." }), {
          status: 401,
          headers: { "Content-Type": "application/json" },
        }),
      ),
    );

    await expect(apiRequest("/auth/me")).rejects.toMatchObject({
      name: "ApiHttpError",
      status: 401,
      message: "Não autorizado.",
    });
  });

  it("throws a network error when the request cannot reach the API", async () => {
    vi.stubGlobal("fetch", vi.fn().mockRejectedValue(new TypeError("Network error")));

    await expect(apiRequest("/health")).rejects.toBeInstanceOf(ApiNetworkError);
  });

  it("returns undefined for an empty 204 response", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(new Response(null, { status: 204 })));

    await expect(apiRequest("/auth/logout")).resolves.toBeUndefined();
  });

  it("throws a validation error when the response does not match its schema", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue(
        new Response(JSON.stringify({ status: "unexpected" }), {
          status: 200,
          headers: { "Content-Type": "application/json" },
        }),
      ),
    );

    await expect(apiRequest("/health", { schema: apiHealthResponseSchema })).rejects.toBeInstanceOf(
      ApiResponseValidationError,
    );
  });

  it("preserves the HTTP status and response data in HTTP errors", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue(
        new Response(JSON.stringify({ message: "Acesso negado." }), {
          status: 403,
          statusText: "Forbidden",
          headers: { "Content-Type": "application/json" },
        }),
      ),
    );

    try {
      await apiRequest("/admin/dashboard");
      throw new Error("Expected request to fail");
    } catch (error) {
      expect(error).toBeInstanceOf(ApiHttpError);

      if (error instanceof ApiHttpError) {
        expect(error.status).toBe(403);
        expect(error.data).toEqual({ message: "Acesso negado." });
      }
    }
  });

  it("throws a parse error when the API returns malformed JSON", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue(
        new Response("{invalid-json", {
          status: 200,
          headers: { "Content-Type": "application/json" },
        }),
      ),
    );

    await expect(apiRequest("/health")).rejects.toBeInstanceOf(ApiResponseParseError);
  });
});
