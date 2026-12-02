import type { Request } from "express";

export type UserRole = "ADMIN" | "USER";

export interface AuthenticatedUser {
  id: string;
  email: string;
  name: string | null;
  role: UserRole;
}

export interface AuthenticatedRequest extends Omit<Request, "cookies"> {
  cookies?: Record<string, string>;
  user?: AuthenticatedUser;
}

export const SESSION_COOKIE = "vlives_session";
export const SESSION_MAX_AGE_MS = 7 * 24 * 60 * 60 * 1000;
