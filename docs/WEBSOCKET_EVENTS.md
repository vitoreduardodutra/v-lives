# Eventos WebSocket (Socket.IO) — V-Lives

## Namespace e conexão

O gateway ativo é o namespace `/overlay`, definido por `SOCKET_NAMESPACES.overlay` e usado por `OverlayGateway`. O contrato também declara `/admin` como constante reservada, mas não há gateway implementado nesse namespace.

O cliente do `apps/game-overlay` converte `VITE_WS_URL` para a origem do servidor e conecta ao namespace `/overlay`. A conexão é iniciada explicitamente pelo `App`, usa os transports `websocket` e `polling`, com reconexão habilitada. Ao conectar, o overlay envia o health ping e tenta entrar na sessão fixa `phase-0-demo`.

## Política de CORS

O gateway rejeita conexões sem cabeçalho `Origin`. Quando há uma origem, ela precisa passar pela validação `isAllowedOrigin` e corresponder exatamente a uma das origens validadas em `API_CORS_ORIGIN`. A lista padrão é `http://localhost:3000,http://localhost:5173`; as entradas aceitam apenas origens HTTP/HTTPS, sem credenciais, caminho, query ou fragmento, e não podem se repetir.

## Implementado no gateway `/overlay`

| Direção                              | Evento              | Dados e comportamento                                                                         |
| ------------------------------------ | ------------------- | --------------------------------------------------------------------------------------------- |
| Cliente → servidor                   | `health:ping`       | Sem payload de aplicação; o cliente fornece callback de acknowledgement.                      |
| Servidor → cliente (acknowledgement) | `health:ping`       | `{ ok: true, serverTime }`, com `serverTime` em formato datetime ISO.                         |
| Cliente → servidor                   | `overlay:join`      | `{ sessionId: string }`; valida e tenta inscrever o cliente na sala identificada pela sessão. |
| Servidor → cliente                   | `session:heartbeat` | `{ sessionId, serverTime }`; emitido ao cliente depois de entrar com sucesso na sala.         |
| Servidor → cliente (acknowledgement) | `overlay:join`      | Sucesso `{ ok: true, sessionId }` ou erro `{ ok: false, error }`.                             |

### `health:ping`

O handler retorna `ok: true` e o horário atual em `serverTime`; o retorno do handler é usado como acknowledgement Socket.IO. O cliente aguarda até cinco segundos e valida a resposta com `healthPingAckSchema`.

### `overlay:join`

O gateway valida o payload recebido com `overlayJoinPayloadSchema`: `sessionId` é aparado com `trim()` e precisa conter ao menos um caractere. Um payload inválido recebe `INVALID_PAYLOAD`; o gateway não consulta a sessão, não entra em sala e não emite heartbeat nesse caso.

Com payload válido, `SessionService.hasSession` verifica se a sessão existe. A sessão de demonstração `phase-0-demo` é criada em memória pelo serviço; não é uma sessão persistida no banco. Se não existir, o acknowledgement informa `SESSION_NOT_FOUND`, sem entrada em sala nem heartbeat.

Para uma sessão existente, o gateway aguarda `client.join(sessionId)`, emite `session:heartbeat` ao cliente que entrou e retorna o acknowledgement de sucesso com o `sessionId` validado. Esse heartbeat é emitido nessa entrada; não é um sinal periódico.

O cliente também valida `sessionId` antes de enviar, valida o acknowledgement recebido com `overlayJoinAckSchema` e aguarda até cinco segundos pela resposta.

## Contratos declarados, mas ainda não implementados

Os contratos compartilhados definem tipos e schemas Zod; isso, por si só, não significa que o gateway emita ou processe o evento.

- **`session:state`:** declarado em `ServerToClientEvents` com payload `GameSessionSnapshot`. O schema `gameSessionSnapshotSchema` define `sessionId`, `gameType` (atualmente `musical-chairs`), `status` (`IDLE`, `LOBBY`, `RUNNING`, `PAUSED`, `FINISHED` ou `CANCELLED`), `playerCount`, `round` (inteiros não negativos) e `updatedAt`. O gateway não emite snapshots e o cliente não escuta esse evento; o estado real da partida ainda não é sincronizado pelo Socket.IO.
- **Eventos normalizados de transmissão:** `normalizedChatEventSchema`, `normalizedGiftEventSchema`, `normalizedFollowEventSchema` e `normalizedStreamEventSchema` existem em `@vlives/game-contracts`. Não são eventos Socket.IO processados pelo gateway e ainda não são integrados ao motor de jogo.
- **Namespace `/admin`:** aparece em `SOCKET_NAMESPACES`, mas não há gateway ou fluxo Socket.IO de administração implementado.

Assim, `session:heartbeat` confirma apenas a entrada bem-sucedida do cliente na sala; não representa snapshot, distribuição contínua do estado da partida ou integração com eventos do TikTok.

## Schemas dos eventos

`packages/game-contracts/src/events.ts` declara `ClientToServerEvents` (`health:ping` e `overlay:join`) e `ServerToClientEvents` (`session:heartbeat` e `session:state`). Os schemas associados aos fluxos implementados são:

- `overlayJoinPayloadSchema`: `sessionId` string não vazia após `trim()`.
- `overlayJoinAckSchema`: acknowledgement discriminado por `ok`, com erro `INVALID_PAYLOAD` ou `SESSION_NOT_FOUND`.
- `healthPingAckSchema`: `ok: true` e `serverTime` datetime.
- `sessionHeartbeatPayloadSchema`: `sessionId` não vazio e `serverTime` datetime.

O handler do gateway valida o payload de entrada de `overlay:join`. A resposta de `health:ping`, os acknowledgements de entrada e o heartbeat são validados pelos schemas no cliente e cobertos pelos testes do gateway; esses retornos não são revalidados com Zod no próprio gateway.

## Diretriz para novos eventos

Antes de considerar um evento funcional, defina seu contrato e schema Zod em `packages/game-contracts`, implemente o processamento ou emissão no serviço correspondente e atualize esta documentação. Mantenha explícita a distinção entre contratos disponíveis e fluxos efetivamente conectados.
