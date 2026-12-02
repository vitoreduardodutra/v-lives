# V-Lives

Plataforma de jogos interativos em tempo real para transmissões ao vivo no TikTok.

## O que é a V-Lives

A **V-Lives** conecta eventos de uma transmissão ao vivo (comentários, presentes e seguidores) a partidas interativas exibidas diretamente no overlay da live. A experiência é inspirada conceitualmente em plataformas como o Livecade, permitindo que criadores engajem sua audiência com jogos dinâmicos e configuráveis.

## Objetivo

Construir uma plataforma modular, confiável e extensível para jogos interativos em transmissões ao vivo no TikTok. A **Dança das Cadeiras (Musical Chairs)** é o primeiro jogo planejado; novos jogos devem poder ser adicionados sem reconstruir o núcleo da plataforma.

## Funcionalidades implementadas

- Cadastro, login, logout e consulta da sessão autenticada, com sessões de autenticação persistidas no PostgreSQL via Prisma.
- Proteção de rotas autenticadas no painel e endpoint administrativo protegido por perfil de acesso.
- Estrutura inicial do motor de jogos, contratos compartilhados, gateway Socket.IO e overlay demonstrativo.

> **Estado atual:** a **Fase 0 — Fundação e Estruturação do Projeto** está concluída. A **Fase 1 — Autenticação, Banco Inicial e Painel Base** está em consolidação; sua implementação e validações técnicas locais foram realizadas, mas a revisão final e correções da auditoria ainda estão em andamento. A Fase 1 não está oficialmente encerrada.

### Limitações atuais

- A sessão `phase-0-demo` do overlay é mantida em memória e não representa uma partida persistida. As sessões de autenticação dos usuários, por outro lado, são persistidas no banco.
- A gestão completa de partidas ainda não está implementada.
- A integração real com transmissões do TikTok ainda não está implementada.
- As regras completas da Dança das Cadeiras ainda não estão implementadas.
- A sincronização de snapshots reais do estado das partidas ainda não está implementada.

## Stack tecnológica

- **Linguagem:** TypeScript (strict)
- **Monorepo:** pnpm Workspaces + Turborepo
- **Painel Web (`apps/web`):** Next.js, React, Tailwind CSS, shadcn/ui
- **Backend (`apps/api`):** NestJS, Socket.IO
- **Game Overlay (`apps/game-overlay`):** Vite, React, Phaser
- **Banco de Dados:** PostgreSQL + Prisma ORM
- **Validação e Qualidade:** Zod, Vitest, Playwright, ESLint, Prettier
- **Ambiente:** Docker Compose, Git, GitHub Actions

## Arquitetura

```text
v-lives/
├── apps/
│   ├── web/            # Painel administrativo (Next.js)
│   ├── api/            # Backend HTTP + WebSocket (NestJS + Socket.IO)
│   └── game-overlay/   # Cena gráfica em tempo real (Vite + React + Phaser)
├── packages/
│   ├── shared/             # Tipos base, Result e validação de ambiente (Zod)
│   ├── game-contracts/     # Schemas Zod e eventos WebSocket/interações
│   ├── game-engine/        # Contratos e runner independente de jogos
│   ├── tiktok-integration/ # Abstração e stubs de providers TikTok
│   ├── config/             # Presets compartilhados de TS, ESLint e Prettier
│   └── ui/                 # Biblioteca de componentes reutilizáveis (shadcn/ui)
├── prisma/             # Schema Prisma e futuras migrations
├── docs/               # Documentação técnica e ADRs (docs/decisions/)
├── tests/              # Testes de integração e E2E (Playwright)
├── scripts/            # Scripts auxiliares de verificação e automação
└── .agents/skills/     # Skills especializadas para agentes no Antigravity
```

Mais detalhes em [docs/ARCHITECTURE.md](./docs/ARCHITECTURE.md).

## Pré-requisitos

- **Node.js:** `>= 22.13.0`
- **pnpm:** `>= 10.0.0` (projeto configurado com `pnpm@12.21.0`)
- **Docker & Docker Compose:** para subir o banco PostgreSQL local
- **Git**

## Instalação e configuração

O procedimento completo de configuração do ambiente, PostgreSQL, Prisma e migrations está em [docs/DEVELOPMENT.md](./docs/DEVELOPMENT.md). Os passos iniciais no PowerShell são:

```powershell
# 1. Instalar dependências do monorepo
pnpm install

# 2. Criar .env somente se ainda não existir; preservar o arquivo existente
if (-not (Test-Path -LiteralPath '.env')) {
  Copy-Item -LiteralPath '.env.example' -Destination '.env' -NoClobber
} else {
  Write-Output '.env já existe e não será sobrescrito.'
}
```

## Execução

### Banco de dados local (PostgreSQL)

Após configurar as variáveis do `.env` conforme [docs/DEVELOPMENT.md](./docs/DEVELOPMENT.md), inicie o PostgreSQL:

```powershell
docker compose up -d
```

O PostgreSQL fica disponível na porta `5433` do host e `5432` dentro do container. Valide o schema, gere o Prisma Client e aplique as migrations conforme a ordem indicada no guia de desenvolvimento.

### Aplicações em desenvolvimento

```powershell
# Subir web (3000), API (3002) e game-overlay (5173) em paralelo via Turborepo
pnpm dev
```

Endereços padrão em desenvolvimento:

- **Painel Web:** `http://localhost:3000`
- **Backend API (Health Check):** `http://localhost:3002/health`
- **Game Overlay:** `http://localhost:5173`

### Build de produção

```powershell
pnpm build
```

## Testes e qualidade

```powershell
# Lint em todo o monorepo
pnpm lint

# Verificação estática de tipos
pnpm typecheck

# Testes unitários dos apps e pacotes (Vitest)
pnpm test

# Testes de integração do workspace
pnpm test:integration

# Testes End-to-End (Playwright)
pnpm test:e2e
```
