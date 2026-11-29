# V-Lives

Plataforma de jogos interativos em tempo real para transmissões ao vivo no TikTok.

## O que é a V-Lives

A **V-Lives** conecta eventos de uma transmissão ao vivo (comentários, presentes e seguidores) a partidas interativas exibidas diretamente no overlay da live. A experiência é inspirada conceitualmente em plataformas como o Livecade, permitindo que criadores engajem sua audiência com jogos dinâmicos e configuráveis.

## Objetivo

Construir uma plataforma modular, confiável e extensível para execução de jogos interativos em lives do TikTok, iniciando pela **Dança das Cadeiras (Musical Chairs)** nas próximas fases e permitindo adicionar novos jogos sem reconstruir o núcleo do sistema.

## Funcionalidades planejadas

- Autenticação e gestão de contas de criadores.
- Conexão desacoplada com transmissões do TikTok por meio de múltiplos providers.
- Painel administrativo web para gerenciamento de partidas, regras e mapeamento de presentes.
- Motor de jogos independente de transporte (`@vlives/game-engine`).
- Overlay gráfico em tempo real (`apps/game-overlay`) compatível com OBS Studio e TikTok LIVE Studio.
- Sincronização de estado via WebSockets (Socket.IO).
- Histórico de sessões, jogadores e eventos persistido em PostgreSQL.

> **Estado atual:** **Fase 0 — Fundação e Estruturação do Projeto**. Somente a base técnica, contratos iniciais, aplicações mínimas, documentação e testes de fundação estão implementados.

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

## Instalação

```bash
# 1. Instalar dependências do monorepo
pnpm install

# 2. Copiar variáveis de ambiente de exemplo
cp .env.example .env

# 3. Gerar o client do Prisma
pnpm db:generate
```

## Execução

### Banco de dados local (PostgreSQL)

```bash
docker compose up -d
```

### Aplicações em desenvolvimento

```bash
# Subir web (3000), api (3001) e game-overlay (5173) em paralelo via Turborepo
pnpm dev
```

Endereços padrão em desenvolvimento:

- **Painel Web:** `http://localhost:3000`
- **Backend API (Health Check):** `http://localhost:3002/health`
- **Game Overlay:** `http://localhost:5173`

### Build de produção

```bash
pnpm build
```

## Testes e qualidade

```bash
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
