import { Badge, Card, CardContent, CardDescription, CardHeader, CardTitle } from "@vlives/ui";
import { ApiHealthBadge } from "@/components/api-health-badge";
import { APP_NAME, getWebPublicConfig } from "@/lib/config";

const plannedModules = [
  {
    title: "Conexão TikTok",
    description: "Gerenciamento de providers desacoplados e status da transmissão ao vivo.",
    phase: "Planejado",
  },
  {
    title: "Gerenciamento de Partidas",
    description: "Controle de sessões, lobby de espectadores e estados em tempo real.",
    phase: "Planejado",
  },
  {
    title: "Configurações dos Jogos",
    description: "Parâmetros da Dança das Cadeiras e mapeamento de presentes.",
    phase: "Planejado",
  },
  {
    title: "Game Overlay",
    description: "Cena Phaser sincronizada via Socket.IO para captura no OBS / TikTok LIVE Studio.",
    phase: "Demo Fase 0",
  },
] as const;

export default function HomePage() {
  const config = getWebPublicConfig();

  return (
    <main className="mx-auto flex min-h-screen max-w-5xl flex-col gap-8 px-6 py-12">
      <header className="flex flex-col justify-between gap-4 border-b border-[var(--border)] pb-6 sm:flex-row sm:items-center">
        <div className="space-y-2">
          <div className="flex items-center gap-3">
            <h1 className="text-3xl font-bold tracking-tight">{APP_NAME}</h1>
            <Badge>Fase 0 — Fundação</Badge>
          </div>
          <p className="text-sm text-[var(--muted-foreground)]">
            Painel administrativo inicial para jogos interativos em transmissões ao vivo no TikTok.
          </p>
        </div>

        <ApiHealthBadge apiUrl={config.NEXT_PUBLIC_API_URL} />
      </header>

      <section aria-label="Módulos planejados" className="grid gap-4 sm:grid-cols-2">
        {plannedModules.map((item) => (
          <Card key={item.title}>
            <CardHeader>
              <div className="flex items-center justify-between gap-2">
                <CardTitle>{item.title}</CardTitle>
                <Badge variant="outline">{item.phase}</Badge>
              </div>
              <CardDescription>{item.description}</CardDescription>
            </CardHeader>
            <CardContent>
              <p className="text-xs text-[var(--muted-foreground)]">
                Estrutura preparada na arquitetura modular do monorepo.
              </p>
            </CardContent>
          </Card>
        ))}
      </section>

      <footer className="mt-auto border-t border-[var(--border)] pt-6 text-xs text-[var(--muted-foreground)]">
        Overlay configurado em{" "}
        <a
          href={config.NEXT_PUBLIC_OVERLAY_URL}
          target="_blank"
          rel="noreferrer"
          className="text-[var(--accent)] underline underline-offset-4"
        >
          {config.NEXT_PUBLIC_OVERLAY_URL}
        </a>
      </footer>
    </main>
  );
}
