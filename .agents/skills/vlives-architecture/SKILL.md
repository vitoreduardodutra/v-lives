---
name: vlives-architecture
description: Orienta decisões estruturais, limites entre apps/packages, fluxo de dependências e design extensível de jogos e providers na plataforma V-Lives. Use ao criar novos módulos, pacotes, integrações ou endpoints.
---

# V-Lives Architecture Skill

Use esta skill sempre que uma tarefa envolver estrutura de pastas, fronteiras entre módulos, novos jogos ou comunicação entre aplicações.

## Regras práticas de fronteira

1. **Verifique a direção das dependências antes de importar:**
   - `packages/config`, `packages/shared`, `packages/ui` não podem depender de nenhum outro pacote interno.
   - `packages/game-contracts` só depende de `@vlives/shared` e `zod`.
   - `packages/game-engine` e `packages/tiktok-integration` só dependem de `@vlives/shared` e `@vlives/game-contracts`.
   - `apps/*` nunca importam uns dos outros; comunicam-se via HTTP ou Socket.IO.
2. **Motor de jogos puro:**
   - Regras de jogo nunca importam NestJS, Prisma, Socket.IO, DOM ou Phaser.
   - Todo novo jogo deve implementar `IGameModule` em `@vlives/game-engine` e ser registrado em `GameRegistry`.
3. **Overlay focado em apresentação:**
   - `apps/game-overlay` consome snapshots e eventos de `@vlives/game-contracts`; não calcula regras autoritativas de partida.
4. **Checklist antes de finalizar mudança arquitetural:**
   - Verificar se há ciclo de dependência entre workspaces.
   - Registrar ADR em `docs/decisions/` se a decisão alterar contratos, stack ou fronteiras.
