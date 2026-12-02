"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Button } from "@vlives/ui";
import { login, register } from "@/lib/api/auth";

type AuthMode = "login" | "register";

interface AuthFormProps {
  mode: AuthMode;
}

export function AuthForm({ mode }: AuthFormProps) {
  const router = useRouter();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const isRegister = mode === "register";

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    setIsSubmitting(true);

    const formData = new FormData(event.currentTarget);
    const email = String(formData.get("email") ?? "");
    const password = String(formData.get("password") ?? "");

    try {
      if (isRegister) {
        const name = String(formData.get("name") ?? "").trim();

        await register({
          ...(name ? { name } : {}),
          email,
          password,
        });
      } else {
        await login({ email, password });
      }

      router.replace("/");
      router.refresh();
    } catch (cause) {
      setError(
        cause instanceof Error
          ? cause.message
          : "Não foi possível concluir a operação. Tente novamente.",
      );
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-[var(--background)] px-5 py-12 text-[var(--foreground)]">
      <div className="w-full max-w-md">
        <Link
          href="/"
          aria-label="Voltar para a página inicial do V-Lives"
          className="mb-10 flex items-center justify-center gap-3"
        >
          <span className="flex size-11 items-center justify-center rounded-xl bg-[var(--primary)] text-xl font-black text-white">
            V
          </span>
          <span className="text-xl font-bold tracking-[0.12em]">
            VLIVES<span className="text-[var(--primary)]">.</span>
          </span>
        </Link>

        <section className="rounded-2xl border border-[var(--border)] bg-[var(--card)] p-6 shadow-2xl sm:p-8">
          <div className="mb-8">
            <p className="mb-3 text-xs font-semibold uppercase tracking-[0.18em] text-[var(--primary)]">
              {isRegister ? "Comece agora" : "Bem-vindo de volta"}
            </p>

            <h1 className="text-2xl font-bold tracking-tight">
              {isRegister ? "Criar sua conta" : "Acesse sua conta"}
              <span className="text-[var(--primary)]">.</span>
            </h1>

            <p className="mt-2 text-sm leading-6 text-[var(--muted-foreground)]">
              {isRegister
                ? "Crie sua conta para começar a utilizar a plataforma V-Lives."
                : "Entre com seus dados para acessar a plataforma V-Lives."}
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-5">
            {isRegister && (
              <div className="space-y-2">
                <label htmlFor="name" className="text-sm font-medium">
                  Nome <span className="text-[var(--muted-foreground)]">(opcional)</span>
                </label>
                <input
                  id="name"
                  name="name"
                  type="text"
                  autoComplete="name"
                  minLength={2}
                  maxLength={80}
                  placeholder="Como podemos chamar você?"
                  disabled={isSubmitting}
                  className="h-11 w-full rounded-xl border border-[var(--input)] bg-[#101010] px-4 text-sm outline-none transition-colors placeholder:text-[#666666] focus:border-[var(--primary)] focus:ring-2 focus:ring-[var(--ring)]/20 disabled:opacity-50"
                />
              </div>
            )}

            <div className="space-y-2">
              <label htmlFor="email" className="text-sm font-medium">
                E-mail
              </label>
              <input
                id="email"
                name="email"
                type="email"
                autoComplete="email"
                maxLength={254}
                required
                placeholder="seu@email.com"
                disabled={isSubmitting}
                className="h-11 w-full rounded-xl border border-[var(--input)] bg-[#101010] px-4 text-sm outline-none transition-colors placeholder:text-[#666666] focus:border-[var(--primary)] focus:ring-2 focus:ring-[var(--ring)]/20 disabled:opacity-50"
              />
            </div>

            <div className="space-y-2">
              <label htmlFor="password" className="text-sm font-medium">
                Senha
              </label>
              <input
                id="password"
                name="password"
                type="password"
                autoComplete={isRegister ? "new-password" : "current-password"}
                minLength={isRegister ? 12 : 1}
                maxLength={128}
                required
                placeholder={isRegister ? "Mínimo de 12 caracteres" : "Sua senha"}
                disabled={isSubmitting}
                className="h-11 w-full rounded-xl border border-[var(--input)] bg-[#101010] px-4 text-sm outline-none transition-colors placeholder:text-[#666666] focus:border-[var(--primary)] focus:ring-2 focus:ring-[var(--ring)]/20 disabled:opacity-50"
              />
              {isRegister && (
                <p className="text-xs text-[var(--muted-foreground)]">
                  Sua senha deve ter entre 12 e 128 caracteres.
                </p>
              )}
            </div>

            {error && (
              <div
                role="alert"
                className="rounded-xl border border-red-900/70 bg-red-950/30 px-4 py-3 text-sm text-red-300"
              >
                {error}
              </div>
            )}

            <Button type="submit" size="lg" disabled={isSubmitting} className="w-full">
              {isSubmitting ? "Aguarde..." : isRegister ? "Criar conta" : "Entrar"}
            </Button>
          </form>

          <div className="mt-7 border-t border-[var(--border)] pt-6 text-center text-sm text-[var(--muted-foreground)]">
            {isRegister ? "Já possui uma conta?" : "Ainda não possui uma conta?"}{" "}
            <Link
              href={isRegister ? "/login" : "/register"}
              className="font-semibold text-white transition-colors hover:text-[var(--primary)]"
            >
              {isRegister ? "Fazer login" : "Criar conta"}
            </Link>
          </div>
        </section>

        <p className="mt-7 text-center text-xs text-[#666666]">
          V-Lives · Jogos interativos para transmissões ao vivo.
        </p>
      </div>
    </main>
  );
}
