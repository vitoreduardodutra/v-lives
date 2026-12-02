import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { AuthForm } from "@/components/auth/auth-form";
import { getServerSession } from "@/lib/auth/server-session";

export const metadata: Metadata = {
  title: "Criar conta | V-Lives",
  description: "Crie sua conta na plataforma V-Lives.",
};

export default async function RegisterPage() {
  const session = await getServerSession();

  if (session.status === "authenticated") {
    redirect("/");
  }

  return <AuthForm mode="register" />;
}
