# Eventos WebSocket (Socket.IO) — V-Lives

## Visão geral

A comunicação em tempo real entre `apps/api` e `apps/game-overlay` (e futuramente com o painel `apps/web`) utiliza **Socket.IO**, com contratos tipados e validados por Zod em `@vlives/game-contracts`.

## Namespaces definidos na Fase 0

- `/overlay`: canal dedicado à sincronização de estado com o `apps/game-overlay`.
- `/admin`: namespace reservado para atualizações em tempo real no painel administrativo (`apps/web`).

## Eventos iniciais (Fase 0)

### Cliente -> Servidor (`ClientToServerEvents`)

| Evento         | Payload                                 | Descrição                                                            |
| -------------- | --------------------------------------- | -------------------------------------------------------------------- |
| `health:ping`  | callback `(ack: HealthPingAck) => void` | Verifica responsividade do gateway WebSocket e retorna `serverTime`. |
| `overlay:join` | `{ sessionId: string }`                 | Inscreve o cliente do overlay na sala da sessão especificada.        |

### Servidor -> Cliente (`ServerToClientEvents`)

| Evento              | Payload                                     | Descrição                                                                |
| ------------------- | ------------------------------------------- | ------------------------------------------------------------------------ |
| `session:heartbeat` | `{ sessionId: string, serverTime: string }` | Confirmação de inscrição na sala e sincronismo básico de relógio.        |
| `session:state`     | `GameSessionSnapshot`                       | Snapshot de estado da partida (contrato preparado para fases seguintes). |

## Regras para novos eventos

1. Todo novo evento deve ser adicionado primeiro em `packages/game-contracts` com schema Zod correspondente.
2. O gateway NestJS (`apps/api`) deve validar payloads recebidos antes de encaminhar ao domínio.
3. Toda alteração deve ser documentada neste arquivo.
