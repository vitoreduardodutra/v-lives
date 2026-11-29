# ADR-005: Abstração de Providers para Integração com TikTok LIVE

- **Status:** Aceita
- **Data:** 2026-11-29

## Contexto

Bibliotecas de integração não oficiais com o TikTok LIVE podem sofrer instabilidades ou exigir troca de estratégia (ex.: conector direto vs. serviço gerenciado como EulerStream), além de inviabilizarem testes determinísticos se acopladas ao núcleo.

## Decisão

Isolar toda integração no pacote `@vlives/tiktok-integration` por trás da interface `TikTokProvider` e da factory `createTikTokProvider`, padronizando saídas no formato `NormalizedStreamEvent` (`@vlives/game-contracts`) e prevendo `TikTokLiveConnectorProvider`, `EulerStreamProvider` e `MockTikTokProvider`.

## Consequências

- **Positivas:** testabilidade offline imediata via `MockTikTokProvider` e substituição transparente do provider real em produção.
- **Cuidados:** manter os providers reais desabilitados até a Fase 2, garantindo que nenhuma conexão externa seja feita durante a Fase 0 ou em testes unitários.
