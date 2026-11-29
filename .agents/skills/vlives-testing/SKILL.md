---
name: vlives-testing
description: Orienta a criação e execução de testes unitários (Vitest), integração e E2E (Playwright) na V-Lives, garantindo testes determinísticos e sem dependências externas reais. Use ao criar features, corrigir bugs ou validar entregas.
---

# V-Lives Testing Skill

Use esta skill ao planejar, escrever ou validar testes no projeto V-Lives.

## Estratégia por camada

1. **Testes unitários (`pnpm test` — Vitest):**
   - Localizados junto ao módulo (`*.test.ts`) em `packages/*` e `apps/*`.
   - Devem rodar 100% offline, sem banco real ou conexão real com TikTok.
   - Para testar fluxos de stream, utilize `MockTikTokProvider` de `@vlives/tiktok-integration`.
2. **Testes de integração (`pnpm test:integration` — Vitest):**
   - Localizados em `tests/integration/`.
   - Validam a composição entre pacotes (ex.: `MockTikTokProvider` -> `GameEngineRunner` -> contratos de `@vlives/game-contracts`).
3. **Testes E2E (`pnpm test:e2e` — Playwright):**
   - Localizados em `tests/e2e/`, executados via biblioteca `@playwright/test` do projeto (independente do Playwright MCP).
   - Validam aplicações reais em execução (`apps/web`, `apps/api/health`, `apps/game-overlay` renderizando canvas Phaser sem erros de console).

## Regras de confiabilidade

- Nunca use dados pessoais reais em fixtures ou testes.
- Não declare testes aprovados sem executá-los após a última edição.
- Nunca enfraqueça asserções para contornar falhas.
