import { apiRequest } from "./client";
import {
  authLogoutResponseSchema,
  authUserResponseSchema,
  loginRequestSchema,
  registerRequestSchema,
  type AuthUser,
  type LoginInput,
  type RegisterInput,
} from "./schemas";

export async function register(input: RegisterInput): Promise<AuthUser> {
  const payload = registerRequestSchema.parse(input);

  const response = await apiRequest("/auth/register", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(payload),
    schema: authUserResponseSchema,
  });

  return response.user;
}

export async function login(input: LoginInput): Promise<AuthUser> {
  const payload = loginRequestSchema.parse(input);

  const response = await apiRequest("/auth/login", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(payload),
    schema: authUserResponseSchema,
  });

  return response.user;
}

export async function getCurrentUser(): Promise<AuthUser> {
  const response = await apiRequest("/auth/me", {
    method: "GET",
    schema: authUserResponseSchema,
  });

  return response.user;
}

export async function logout(): Promise<void> {
  await apiRequest("/auth/logout", {
    method: "POST",
    schema: authLogoutResponseSchema,
  });
}
