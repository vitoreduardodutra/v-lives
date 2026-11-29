# ADR-004: Persistência com PostgreSQL 16 e Prisma ORM 7

- **Status:** Aceita
- **Data:** 2026-11-29

## Contexto

A plataforma precisa de persistência relacional confiável para contas, conexões de transmissão, partidas, jogadores, configurações, mapeamento de presentes e histórico de eventos.

## Decisão

Utilizar **PostgreSQL 16** via Docker Compose para desenvolvimento local e **Prisma ORM (`7.10.1`)** configurado com `prisma.config.ts` e `prisma/schema.prisma`, gerando o client em `prisma/generated/client` (fora de `node_modules`). Evitou-se a versão `8.0.0-rc.36` por ser pré-lançamento (_release candidate_).

## Consequências

- **Positivas:** configuração explícita da URL de banco em `prisma.config.ts`, compatibilidade limpa com pnpm workspaces e base pronta para migrations incrementais sem modelos especulativos na Fase 0.
- **Cuidados:** manter `prisma generate` no fluxo de setup e validar migrations a cada mudança de schema nas próximas fases.

## Fontes técnicas consultadas

- Context7 (`/websites/prisma_io`): configuração oficial de `prisma.config.ts` e `prisma/schema.prisma` no Prisma 7 para PostgreSQL.
