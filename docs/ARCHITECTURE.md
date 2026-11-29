# Arquitetura da V-Lives

## Visão geral

A **V-Lives** adota uma arquitetura modular em monorepo (`pnpm` Workspaces + Turborepo), separando claramente a camada administrativa, o backend em tempo real, o overlay gráfico e os pacotes de domínio/contratos compartilhados.

```text
+-------------------+        HTTP / REST        +---------------------+
|    apps/web       | ------------------------> |      apps/api       |
| (Next.js + UI)    | <------------------------ | (NestJS + Socket.IO)|
+-------------------+                           +----------+----------+
                                                           |
                                              WebSocket    |   Prisma ORM
                                             (/overlay)    |
                                                           v
+-------------------+                           +---------------------+
| apps/game-overlay | <------------------------ |     PostgreSQL      |
| (Vite+React+Phaser)                           +---------------------+
+-------------------+
```

## Camadas e responsabilidades

### Aplicações (`apps/`)

1. **`apps/web` (Painel Administrativo):**
   - Construído com Next.js, React, Tailwind CSS v4 e `@vlives/ui` (base shadcn/ui).
   - Responsável por autenticação futura, configuração de conta TikTok, criação/controle de partidas e ajustes de jogos.
2. **`apps/api` (Backend e Orquestração):**
   - Construído com NestJS e Socket.IO.
   - Expõe endpoints HTTP (como `GET /health`), gerencia sessões, valida eventos com Zod, executa o `@vlives/game-engine`, consome providers do `@vlives/tiktok-integration` e transmite snapshots em tempo real para o overlay.
3. **`apps/game-overlay` (Overlay da Transmissão):**
   - Construído com Vite, React e Phaser.
   - Renderiza o palco visual da partida para captura em softwares de transmissão (OBS Studio / TikTok LIVE Studio), mantendo lógica visual desacoplada das regras de negócio.

### Pacotes compartilhados (`packages/`)

| Pacote                       | Responsabilidade                                                        | Dependências internas                      |
| ---------------------------- | ----------------------------------------------------------------------- | ------------------------------------------ |
| `@vlives/config`             | Presets compartilhados de TSConfig, ESLint e Prettier                   | —                                          |
| `@vlives/shared`             | Constantes, `Result`, branded IDs e `parseEnv` (Zod)                    | —                                          |
| `@vlives/game-contracts`     | Contratos Zod de sessões, eventos WS e interações                       | `@vlives/shared`                           |
| `@vlives/tiktok-integration` | Interface `TikTokProvider` e implementações desacopladas                | `@vlives/shared`, `@vlives/game-contracts` |
| `@vlives/game-engine`        | Contratos de jogos (`IGameModule`), `GameRegistry` e `GameEngineRunner` | `@vlives/shared`, `@vlives/game-contracts` |
| `@vlives/ui`                 | Componentes visuais reutilizáveis (shadcn/ui + Tailwind v4)             | —                                          |

## Princípios arquiteturais

- **Grafo acíclico de dependências (DAG):** nenhum pacote pode importar de aplicações (`apps/*`) nem formar ciclos entre `packages/*`.
- **Contratos como fonte única de verdade:** payloads HTTP/WS e eventos normalizados são definidos com Zod em `@vlives/game-contracts`.
- **Extensibilidade multi-jogos:** novos jogos implementam `IGameModule` e são registrados em `GameRegistry` sem alterar transporte WebSocket ou estrutura central.
- **Segurança por padrão:** validação estrita de variáveis de ambiente e fronteiras externas, sem segredos expostos ao cliente.
