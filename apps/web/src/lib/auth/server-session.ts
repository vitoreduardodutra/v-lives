import { cookies } from "next/headers";
import { getWebPublicConfig } from "@/lib/config";
import { authUserResponseSchema, type AuthUser } from "@/lib/api/schemas";

const SESSION_COOKIE = "vlives_session";

export type ServerSessionResult =
  | { status: "authenticated"; user: AuthUser }
  | { status: "unauthenticated" }
  | { status: "unavailable" };

export async function getServerSession(): Promise<ServerSessionResult> {
  const cookieStore = await cookies();
  const token = cookieStore.get(SESSION_COOKIE)?.value;

  if (!token) {
    return { status: "unauthenticated" };
  }

  try {
    const { NEXT_PUBLIC_API_URL } = getWebPublicConfig();
    const baseUrl = NEXT_PUBLIC_API_URL.replace(/\/+$/, "");

    const response = await fetch(`${baseUrl}/auth/me`, {
      method: "GET",
      headers: {
        Cookie: `${SESSION_COOKIE}=${token}`,
      },
      cache: "no-store",
    });

    if (response.status === 401) {
      return { status: "unauthenticated" };
    }

    if (!response.ok) {
      return { status: "unavailable" };
    }

    const payload: unknown = await response.json();
    const result = authUserResponseSchema.safeParse(payload);

    if (!result.success) {
      return { status: "unavailable" };
    }

    return {
      status: "authenticated",
      user: result.data.user,
    };
  } catch {
    return { status: "unavailable" };
  }
}
