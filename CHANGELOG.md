# Changelog

Todas as alterações relevantes da **V-Lives** serão documentadas neste arquivo.

O formato segue [Keep a Changelog](https://keepachangelog.com/pt-BR/1.1.0/) e o projeto adota [Versionamento Semântico](https://semver.org/lang/pt-BR/).

## [Unreleased]

### Added

- **Fase 0 — Fundação e Estruturação do Projeto**:
  - Monorepo configurado com `pnpm` Workspaces e Turborepo.
  - Configuração base estrita de TypeScript, ESLint, Prettier, Vitest e Playwright.
  - Pacotes compartilhados iniciais: `@vlives/shared`, `@vlives/game-contracts`, `@vlives/game-engine`, `@vlives/tiktok-integration`, `@vlives/config` e `@vlives/ui`, incluindo a estrutura inicial de registro e execução de módulos de jogo.
  - Aplicações iniciais: `apps/web` (Next.js + Tailwind v4), `apps/api` (NestJS + Socket.IO + `/health`) e `apps/game-overlay` (Vite + React + Phaser).
  - Infraestrutura inicial de banco de dados com `docker-compose.yml` (PostgreSQL 16) e `prisma/schema.prisma`.
  - Documentação técnica em `docs/`, ADRs iniciais em `docs/decisions/` e 4 Skills da V-Lives em `.agents/skills/`.
  - Pipeline inicial de CI em `.github/workflows/ci.yml`.
- **Fase 1 — Autenticação, persistência e painel:**
  - Fluxos de cadastro, login, logout e consulta de sessão no frontend e na API, com sessões de autenticação persistidas e revogadas no PostgreSQL via Prisma.
  - Perfis `ADMIN` e `USER`, proteção de rotas autenticadas e administrativas e endpoint administrativo protegido.
- **Gateway e overlay de demonstração:**
  - Gateway Socket.IO `/overlay` com acknowledgement para `health:ping`, entrada validada em sessões existentes, acknowledgement de entrada e emissão de `session:heartbeat`.
  - Overlay conectado à sessão de demonstração em memória, com indicadores de conexão, ping e sessão.
  - Apresentação da indisponibilidade da API no frontend com opção de tentar novamente.
- **Qualidade:**
  - Testes unitários para configuração de ambiente e gateway, cenários E2E de autenticação e conexão simultânea de overlays, e script de cobertura.

### Changed

- Centralização da validação de `API_CORS_ORIGIN` para HTTP e WebSocket, validação de ambiente e exigência de `DATABASE_URL` e `SESSION_SECRET` fora de testes; atualização do `.env.example`, proteção de arquivos `.env` e variáveis do Turborepo.
- Expansão do workflow de CI para provisionar PostgreSQL e executar migrations, formatação, lint, verificação de tipos, testes unitários e de integração, cobertura, build e E2E.
- Simplificação da página inicial para uma biblioteca de jogos, com navegação reduzida e apresentação do primeiro jogo planejado.
- Refinamento dos tokens e componentes visuais compartilhados para manter a identidade Dark Premium.
- Remoção dos módulos genéricos e das seções de visão geral que ainda não representavam funcionalidades disponíveis.
- Atualização da documentação de arquitetura, banco de dados, desenvolvimento, eventos WebSocket, roadmap e persistência.
- A documentação esclarece que a integração real com TikTok, as regras da Dança das Cadeiras, a persistência de partidas e a sincronização de snapshots permanecem planejadas; contratos e demonstrações não representam essas funcionalidades concluídas.
