# ADR-001: Adoção de Monorepo com pnpm Workspaces e Turborepo

- **Status:** Aceita
- **Data:** 2026-11-29

## Contexto

A V-Lives combina três aplicações distintas (`web`, `api` e `game-overlay`) que compartilham contratos de eventos, utilitários de validação, motor de jogos e biblioteca de UI. Sem orquestração unificada, contratos tendem a divergir e builds tornam-se lentos ou inconsistentes.

## Decisão

Adotar **pnpm Workspaces** com **Turborepo** (`turbo.json`) para gerenciar dependências internas via protocolo `workspace:*` e orquestrar tarefas (`build`, `lint`, `typecheck`, `test`, `dev`) com cache e grafo topológico (`dependsOn: ["^build"]`).

## Consequências

- **Positivas:** compartilhamento imediato de tipos e schemas Zod; garantia de ordem de build; execução paralela e cacheável em CI.
- **Cuidados:** manter grafo acíclico rigoroso entre pacotes (`packages/*`) e nunca importar de `apps/*` dentro de `packages/*`.

## Fontes técnicas consultadas

- Context7 (`/vercel/turborepo`): configuração oficial de `turbo.json` (`tasks`, `dependsOn`, `outputs`, `inputs`).
