# Changelog

Todas as alterações relevantes da **V-Lives** serão documentadas neste arquivo.

O formato segue [Keep a Changelog](https://keepachangelog.com/pt-BR/1.1.0/) e o projeto adota [Versionamento Semântico](https://semver.org/lang/pt-BR/).

## [Unreleased]

### Added

- **Fase 0 — Fundação e Estruturação do Projeto**:
  - Monorepo configurado com `pnpm` Workspaces e Turborepo.
  - Configuração base estrita de TypeScript, ESLint, Prettier, Vitest e Playwright.
  - Pacotes compartilhados iniciais: `@vlives/shared`, `@vlives/game-contracts`, `@vlives/game-engine`, `@vlives/tiktok-integration`, `@vlives/config` e `@vlives/ui`.
  - Aplicações iniciais: `apps/web` (Next.js + Tailwind v4), `apps/api` (NestJS + Socket.IO + `/health`) e `apps/game-overlay` (Vite + React + Phaser).
  - Infraestrutura inicial de banco de dados com `docker-compose.yml` (PostgreSQL 16) e `prisma/schema.prisma`.
  - Documentação técnica em `docs/`, ADRs iniciais em `docs/decisions/` e 4 Skills da V-Lives em `.agents/skills/`.
  - Pipeline inicial de CI em `.github/workflows/ci.yml`.
