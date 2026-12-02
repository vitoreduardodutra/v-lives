# Arquitetura da V-Lives

## Visão geral

A **V-Lives** adota uma arquitetura modular em monorepo (`pnpm` Workspaces + Turborepo), separando claramente a camada administrativa, o backend em tempo real, o overlay gráfico e os pacotes de domínio/contratos compartilhados.

```text
+----------------------+       HTTP / REST       +----------------------+
|      apps/web        | <---------------------> |       apps/api       |
|    Next.js + React   |                         |   NestJS + Socket.IO |
+----------------------+                         |                      |
                                                 |     Prisma ORM       |
+----------------------+       WebSocket         |          |           |
|  apps/game-overlay   | ----------------------> |          v           |
|   Vite + React       |       /overlay           +----------+-----------+
|      + Phaser        |                                    |
+----------------------+                                    v
                                                 +----------------------+
                                                 |     PostgreSQL       |
                                                 +----------------------+
```

## Camadas e responsabilidades

### Aplicações (`apps/`)

1. **`apps/web` (Painel Administrativo):**
   - Construído com Next.js, React, Tailwind CSS v4 e `@vlives/ui` (base shadcn/ui).
   - Implementa cadastro, login, logout e consulta da sessão autenticada, além de proteger as rotas administrativas.
   - A biblioteca inicial de jogos está disponível, mas configuração de contas TikTok, criação e controle de partidas e ajustes completos dos jogos ainda não estão implementados.
2. **`apps/api` (Backend e Orquestração):**
   - Construído com NestJS e Socket.IO.
   - Expõe endpoints HTTP, incluindo health check, autenticação e acesso administrativo protegido.
   - Gerencia autenticação e sessões de usuários com persistência via Prisma.
   - O namespace Socket.IO `/overlay` valida health ping e entrada em sessões existentes, emitindo heartbeat após a entrada.
   - O `SessionService` mantém uma sessão de demonstração em memória, utilizando a estrutura inicial do `@vlives/game-engine`.
   - Os providers de `@vlives/tiktok-integration` ainda não estão integrados ao fluxo da API.
   - O gateway ainda não emite snapshots reais do estado da partida.
3. **`apps/game-overlay` (Overlay da Transmissão):**
   - Construído com Vite, React e Phaser.
   - Renderiza o palco visual da partida para captura em softwares de transmissão (OBS Studio / TikTok LIVE Studio), mantendo lógica visual desacoplada das regras de negócio.
   - Atualmente conecta-se à sessão fixa `phase-0-demo`, monitora a conexão WebSocket e recebe heartbeats, mas ainda não consome `session:state` nem renderiza o estado real da partida.

### Pacotes compartilhados (`packages/`)

| Pacote                       | Responsabilidade                                                                                      | Dependências internas                      |
| ---------------------------- | ----------------------------------------------------------------------------------------------------- | ------------------------------------------ |
| `@vlives/config`             | Presets compartilhados de TSConfig, ESLint e Prettier                                                 | —                                          |
| `@vlives/shared`             | Constantes, `Result`, branded IDs e `parseEnv` (Zod)                                                  | —                                          |
| `@vlives/game-contracts`     | Contratos Zod de sessões, eventos WS e interações                                                     | `@vlives/shared`                           |
| `@vlives/tiktok-integration` | Interface `TikTokProvider`, Mock funcional para simulação isolada e placeholders para providers reais | `@vlives/shared`, `@vlives/game-contracts` |
| `@vlives/game-engine`        | Contratos de jogos (`IGameModule`), `GameRegistry` e `GameEngineRunner`                               | `@vlives/shared`, `@vlives/game-contracts` |
| `@vlives/ui`                 | Componentes visuais reutilizáveis (shadcn/ui + Tailwind v4)                                           | —                                          |

## Princípios arquiteturais

- **Grafo acíclico de dependências (DAG):** nenhum pacote pode importar de aplicações (`apps/*`) nem formar ciclos entre `packages/*`.
- **Contratos compartilhados:** eventos WebSocket e eventos normalizados possuem contratos e validações Zod centralizados em `@vlives/game-contracts`. Schemas específicos de cada aplicação permanecem próximos de seus respectivos módulos.
- **Extensibilidade multi-jogos:** novos jogos devem implementar `IGameModule` e ser registrados em `GameRegistry`, mantendo suas regras desacopladas do transporte WebSocket e das aplicações.
- **Segurança por padrão:** validação estrita de variáveis de ambiente e fronteiras externas, sem segredos expostos ao cliente.
