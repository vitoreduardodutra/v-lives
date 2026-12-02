import type { ReactNode } from "react";
import { redirect } from "next/navigation";
import { SessionUnavailable } from "@/components/auth/session-unavailable";
import { getServerSession } from "@/lib/auth/server-session";

export default async function ProtectedLayout({ children }: Readonly<{ children: ReactNode }>) {
  const session = await getServerSession();

  if (session.status === "unauthenticated") {
    redirect("/login");
  }

  if (session.status === "unavailable") {
    return <SessionUnavailable />;
  }

  return children;
}
