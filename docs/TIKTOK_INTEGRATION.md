# Integração com TikTok LIVE — V-Lives

## Arquitetura de Providers

A integração com o TikTok é abstraída no pacote `@vlives/tiktok-integration` por meio da interface `TikTokProvider`, evitando que a API ou o motor de jogos dependam diretamente de uma biblioteca ou fornecedor específico.

### Providers planejados

1. **`TikTokLiveConnectorProvider` (`tiktok-live-connector`):**
   - Reservado para conexão direta baseada na biblioteca `tiktok-live-connector`.
2. **`EulerStreamProvider` (`eulerstream`):**
   - Reservado para integração gerenciada via EulerStream quando houver necessidade de maior estabilidade/escala em lives.
3. **`MockTikTokProvider` (`mock`):**
   - Implementação simulada para desenvolvimento offline, demonstrações locais e testes automatizados determinísticos.

## Normalização de eventos

Todos os providers devem converter eventos brutos do TikTok para o union discriminado `NormalizedStreamEvent` definido em `@vlives/game-contracts`:

- `chat`: mensagens e comandos enviados por espectadores.
- `gift`: presentes recebidos, incluindo identificador, nome, repetição e valor em diamantes.
- `follow`: eventos de novo seguidor durante a transmissão.

## Escopo da Fase 0

- **Nenhuma conexão real com o TikTok é realizada nesta fase.**
- Nenhuma credencial ou API Key externa é exigida ou armazenada.
- Apenas os contratos, a factory (`createTikTokProvider`) e os stubs iniciais existem e são testados via `MockTikTokProvider`.
