# Roadmap Incremental — V-Lives

O desenvolvimento da **V-Lives** é conduzido por fases pequenas, testáveis e revisadas antes do avanço para a etapa seguinte.

## Fase 0 — Fundação e Estruturação do Projeto (Atual)

- Monorepo `pnpm` + Turborepo com TypeScript estrito.
- Pacotes base (`shared`, `game-contracts`, `game-engine`, `tiktok-integration`, `config`, `ui`).
- Aplicações mínimas funcionais (`apps/web`, `apps/api` com `/health`, `apps/game-overlay` com cena Phaser demo).
- PostgreSQL + Docker Compose + Prisma inicial.
- Documentação completa, ADRs, 4 Skills Antigravity, testes e CI.

## Fase 1 — Autenticação, Banco Inicial e Painel Base

- Evolução do schema Prisma (`User`, `Account`) e primeira migration real.
- Fluxo de autenticação no backend e no painel administrativo (`apps/web`).
- Proteção de rotas e validação de sessão.

## Fase 2 — Integração TikTok Desacoplada

- Implementação real dos providers planejados (`TikTokLiveConnectorProvider` e/ou `EulerStreamProvider`).
- Persistência de `StreamConnection` e interface de conexão no painel web.
- Modo simulador utilizando `MockTikTokProvider` no ambiente de desenvolvimento.

## Fase 3 — Motor de Partidas e Primeiro Jogo (Dança das Cadeiras)

- Implementação das regras da **Dança das Cadeiras** como módulo em `@vlives/game-engine`.
- Orquestração de `GameSession`, `Player`, `GameSettings` e `GameEvent`.
- Sincronização em tempo real via Socket.IO e renderização completa no `apps/game-overlay` (avatares, cadeiras, animações e eliminação).

## Fase 4 — Economia de Presentes, Polimento e Produção

- Mapeamento customizável de presentes (`GiftMapping`).
- Observabilidade, hardening de segurança, pipeline de deploy e novos jogos no motor.
