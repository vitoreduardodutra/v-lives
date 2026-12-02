import {
  Armchair,
  Badge,
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  Gamepad2,
} from "@vlives/ui";
import { SessionControl } from "@/components/auth/session-control";
import { APP_NAME } from "@/lib/config";

export default function HomePage() {
  return (
    <main className="min-h-screen bg-[var(--background)] text-[var(--foreground)] lg:flex">
      <aside className="hidden w-60 shrink-0 flex-col border-r border-[var(--border)] bg-[#101010] lg:flex">
        <div className="flex h-20 items-center gap-3 border-b border-[var(--border)] px-6">
          <div className="flex size-9 items-center justify-center rounded-lg bg-[var(--primary)] text-lg font-black text-white">
            V
          </div>
          <span className="text-lg font-bold tracking-[0.12em]">
            VLIVES<span className="text-[var(--primary)]">.</span>
          </span>
        </div>

        <nav aria-label="Menu principal" className="px-4 py-7">
          <p className="mb-3 px-3 text-[10px] font-semibold tracking-[0.2em] text-[#777777]">
            MENU PRINCIPAL
          </p>
          <div
            aria-current="page"
            className="flex items-center gap-3 rounded-lg border-l-2 border-[var(--primary)] bg-[#291516] px-3 py-3 text-sm font-semibold text-white"
          >
            <Gamepad2 size={17} aria-hidden="true" />
            Jogos
          </div>
        </nav>

        <div className="mt-auto border-t border-[var(--border)] p-5">
          <p className="text-[10px] font-semibold tracking-[0.12em] text-[#777777]">
            {APP_NAME.toUpperCase()}
          </p>
          <p className="mt-1 text-xs text-[#858585]">Plataforma de jogos LIVE</p>
        </div>
      </aside>

      <section className="flex min-h-screen min-w-0 flex-1 flex-col">
        <header className="flex min-h-20 items-center justify-between gap-4 border-b border-[var(--border)] px-5 sm:px-8">
          <div className="flex items-center gap-3">
            <div className="flex size-9 items-center justify-center rounded-lg bg-[var(--primary)] font-bold text-white lg:hidden">
              V
            </div>
            <div>
              <p className="text-sm font-semibold">Jogos</p>
              <p className="mt-0.5 text-xs text-[#858585]">Biblioteca de jogos</p>
            </div>
          </div>

          <SessionControl />
        </header>

        <div className="mx-auto w-full max-w-[1400px] flex-1 px-5 py-8 sm:px-8 sm:py-10">
          <div className="mb-8">
            <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
              Escolha seu jogo
              <span className="text-[var(--primary)]">.</span>
            </h1>
            <p className="mt-2 text-sm text-[var(--muted-foreground)]">
              Seus jogos interativos para transmissões ao vivo.
            </p>
          </div>

          <section aria-label="Biblioteca de jogos" className="max-w-md">
            <Card className="overflow-hidden transition-colors hover:border-[#454545]">
              <div className="flex aspect-[16/9] items-center justify-center border-b border-[var(--border)] bg-gradient-to-br from-[#251819] to-[#151515]">
                <div className="flex size-20 items-center justify-center rounded-2xl border border-[#573033] bg-[#301b1d] text-5xl">
                  <Armchair
                    size={48}
                    strokeWidth={1.5}
                    aria-label="Cadeira"
                    className="text-[#b66b6b]"
                  />
                </div>
              </div>

              <CardHeader className="gap-3">
                <div className="flex items-center justify-between gap-3">
                  <CardTitle className="text-lg">Dança das Cadeiras</CardTitle>
                  <Badge variant="outline">Em desenvolvimento</Badge>
                </div>
                <CardDescription className="leading-6">
                  Um jogo interativo em que os espectadores participam diretamente da transmissão ao
                  vivo.
                </CardDescription>
              </CardHeader>

              <CardContent>
                <div className="flex items-center gap-2 border-t border-[var(--border)] pt-4 text-xs text-[#858585]">
                  <span className="size-1.5 rounded-full bg-[#777777]" />
                  Primeiro jogo da plataforma
                </div>
              </CardContent>
            </Card>
          </section>
        </div>

        <footer className="border-t border-[var(--border)] px-5 py-5 sm:px-8">
          <p className="text-xs text-[#666666]">
            {APP_NAME} · Jogos interativos para transmissões ao vivo.
          </p>
        </footer>
      </section>
    </main>
  );
}
