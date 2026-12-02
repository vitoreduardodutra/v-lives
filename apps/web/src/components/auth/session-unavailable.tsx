"use client";

import { useRouter } from "next/navigation";

export function SessionUnavailable() {
  const router = useRouter();

  return (
    <main className="flex min-h-screen items-center justify-center bg-[var(--background)] px-5 text-[var(--foreground)]">
      <section
        role="alert"
        aria-labelledby="session-unavailable-title"
        className="w-full max-w-md rounded-xl border border-[var(--border)] bg-[#151515] p-8 text-center shadow-2xl"
      >
        <div className="mx-auto mb-5 flex size-14 items-center justify-center rounded-full border border-[#573033] bg-[#301b1d] text-2xl font-bold text-[#d88b8b]">
          !
        </div>

        <h1 id="session-unavailable-title" className="text-xl font-bold tracking-tight text-white">
          Servico temporariamente indisponivel
        </h1>

        <p className="mt-3 text-sm leading-6 text-[#a0a0a0]">
          {
            "Nao foi possivel validar sua sessao porque a API nao esta respondendo. Verifique sua conexao e tente novamente."
          }
        </p>

        <button
          type="button"
          onClick={() => router.refresh()}
          className="mt-7 w-full rounded-lg bg-[var(--primary)] px-4 py-3 text-sm font-semibold text-white transition-opacity hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--ring)] focus-visible:ring-offset-2 focus-visible:ring-offset-[#151515]"
        >
          Tentar novamente
        </button>
      </section>
    </main>
  );
}
