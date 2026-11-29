# AGENTS.md — Manual Permanente dos Agentes da V-Lives

Este documento é a referência permanente para agentes de IA e desenvolvedores que atuam no repositório **V-Lives**.

## 1. Contexto do produto

A **V-Lives** é uma plataforma de jogos interativos para transmissões ao vivo no TikTok, inspirada conceitualmente em experiências como o Livecade. Espectadores interagem por meio de comentários, presentes e eventos da transmissão.

- **Primeiro jogo planejado:** Dança das Cadeiras (_Musical Chairs_).
- **Princípio de extensibilidade:** novos jogos devem ser plugados no `@vlives/game-engine` sem acoplamento com NestJS, Socket.IO, Prisma ou Phaser.
- **Desenvolvimento incremental:** o projeto avança por fases validadas. Nunca implemente funcionalidades de fases futuras sem autorização explícita.

## 2. Arquitetura e stack

- **Linguagem:** TypeScript (`strict: true`, `noUncheckedIndexedAccess: true`, `exactOptionalPropertyTypes: true`).
- **Monorepo:** `pnpm` Workspaces + Turborepo.
- **Apps:**
  - `apps/web`: Next.js (App Router) + React + Tailwind CSS v4 + shadcn/ui (`@vlives/ui`).
  - `apps/api`: NestJS + Socket.IO + Zod (`GET /health` e gateways WebSocket).
  - `apps/game-overlay`: Vite + React + Phaser (`DemoOverlayScene` na Fase 0).
- **Pacotes compartilhados (`packages/*`):**
  - `@vlives/shared`: constantes, `Result<T, E>`, tipos base e `parseEnv` (Zod).
  - `@vlives/game-contracts`: schemas Zod e tipagens de eventos WebSocket e interações normalizadas.
  - `@vlives/game-engine`: interfaces `IGameModule`, `GameRegistry` e `GameEngineRunner`.
  - `@vlives/tiktok-integration`: interface `TikTokProvider`, `TikTokLiveConnectorProvider`, `EulerStreamProvider`, `MockTikTokProvider` e `createTikTokProvider`.
  - `@vlives/config`: presets de TypeScript, ESLint e Prettier.
  - `@vlives/ui`: componentes reutilizáveis baseados em shadcn/ui e Tailwind v4.
- **Banco de Dados:** PostgreSQL (Docker Compose) + Prisma ORM (`prisma/schema.prisma`, `prisma.config.ts`).

## 3. Estrutura de pastas

```text
apps/               Aplicações executáveis (web, api, game-overlay)
packages/           Bibliotecas internas compartilhadas (@vlives/*)
prisma/             Schema Prisma e futuras migrations
docs/               Documentação funcional/técnica e ADRs em docs/decisions/
tests/              Testes transversais (integration/ e e2e/)
scripts/            Scripts operacionais de apoio
.agents/skills/     Skills específicas do projeto para Google Antigravity
.github/workflows/  Pipelines de CI
```

## 4. Convenções de código e nomenclatura

- **Idioma no código:** identificadores, nomes de arquivos, símbolos, logs e mensagens técnicas em **inglês**; documentação, comentários de negócio voltados ao time e UI em **português brasileiro**.
- **Arquivos:** `kebab-case` para módulos utilitários, configs e serviços NestJS (`health.controller.ts`, `mock-tiktok.provider.ts`); `PascalCase` para componentes React principais (`PhaserStage.tsx`).
- **Símbolos:** `PascalCase` para classes, interfaces, types e componentes React; `camelCase` para funções, métodos e variáveis; `UPPER_SNAKE_CASE` para constantes globais.
- **Imports:** utilize `import type` para importações exclusivamente de tipo (`@typescript-eslint/consistent-type-imports`).
- **Validação de entrada:** todo payload externo (HTTP, WebSocket, variáveis de ambiente, eventos de stream) deve ser validado com `zod`.

## 5. Regras de desenvolvimento

1. Consulte a documentação oficial atualizada via **Context7 MCP** antes de usar APIs novas de frameworks/bibliotecas.
2. Nunca introduza dependências circulares entre pacotes (`packages/*`).
3. Mantenha o motor de jogos (`@vlives/game-engine`) puro e testável sem I/O de rede, banco ou DOM.
4. Preserve o isolamento entre `apps/web`, `apps/api` e `apps/game-overlay`: a comunicação entre eles deve passar apenas por HTTP/WebSocket respeitando `@vlives/game-contracts`.
5. Não crie arquivos vazios nem scripts fictícios.

## 6. Como executar o projeto e os testes

- Subir banco: `docker compose up -d`
- Gerar Prisma Client: `pnpm db:generate`
- Desenvolvimento: `pnpm dev`
- Build: `pnpm build`
- Lint: `pnpm lint`
- Typecheck: `pnpm typecheck`
- Testes unitários: `pnpm test`
- Testes de integração: `pnpm test:integration`
- Testes E2E: `pnpm test:e2e`

## 7. Como atualizar documentação

- Toda decisão arquitetural relevante exige um ADR em `docs/decisions/ADR-XXX-titulo.md`.
- Alterações em eventos Socket.IO devem atualizar `packages/game-contracts` e `docs/WEBSOCKET_EVENTS.md`.
- Alterações no banco devem atualizar `prisma/schema.prisma` e `docs/DATABASE.md`.
- Mudanças perceptíveis entre entregas devem ser registradas em `CHANGELOG.md`.

## 8. Regras de segurança

- Nunca versionar `.env`, tokens, chaves privadas ou credenciais.
- Validar variáveis de ambiente no bootstrap usando `parseEnv` / Zod.
- Nunca expor segredos ou variáveis privadas em `NEXT_PUBLIC_*` ou `VITE_*`.
- Não usar dados pessoais reais em fixtures, mocks ou testes.
- Não realizar conexões reais com o TikTok sem autorização da fase correspondente.

## 9. Restrições arquiteturais

- Não substituir tecnologias da stack sem justificativa técnica formal e aprovação humana.
- Não relaxar configurações do TypeScript (`strict`, `noUncheckedIndexedAccess`, `exactOptionalPropertyTypes`) ou regras de ESLint para mascarar erros.
- Não modificar configurações globais do Google Antigravity a partir de tarefas do projeto.
