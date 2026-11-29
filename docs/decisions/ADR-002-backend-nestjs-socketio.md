# ADR-002: Backend em NestJS com Socket.IO e Contratos Zod

- **Status:** Aceita
- **Data:** 2026-11-29

## Contexto

O backend precisa servir APIs HTTP administrativas, gerenciar conexões WebSocket de baixa latência com o `apps/game-overlay` e orquestrar sessões de jogos e integrações externas com arquitetura modular.

## Decisão

Utilizar **NestJS (`^12.6.3`)** com **Socket.IO (`^4.8.4`)** via `@nestjs/websockets` e `@nestjs/platform-socket.io`, expondo o namespace `/overlay` e validando payloads externos com **Zod (`^4.6.7`)** a partir de `@vlives/game-contracts`.

## Consequências

- **Positivas:** separação clara entre controllers HTTP, gateways WebSocket e futuros módulos de domínio; tipagem compartilhada entre servidor e cliente.
- **Cuidados:** manter `emitDecoratorMetadata` e `experimentalDecorators` habilitados no `tsconfig.json` do backend e compilar com `tsc` para preservar metadados de injeção de dependência.

## Fontes técnicas consultadas

- Context7 (`/nestjs/docs.nestjs.com`): `@WebSocketGateway`, `@SubscribeMessage`, `@WebSocketServer`, `enableShutdownHooks` e health checks.
