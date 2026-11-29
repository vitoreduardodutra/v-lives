# Regras e Arquitetura de Jogos — V-Lives

## Princípio de isolamento

Todo jogo da V-Lives vive desacoplado de transporte (HTTP/WebSocket), banco de dados e renderização (Phaser). A interface comum está definida em `@vlives/game-engine` (`IGameModule`).

```text
Eventos normalizados (@vlives/game-contracts)
   -> GameEngineRunner (@vlives/game-engine)
   -> Snapshot imutável (GameSessionSnapshot)
   -> Backend transmite via Socket.IO -> Overlay renderiza no Phaser
```

## Ciclo de vida padrão de uma partida

O `GameEngineRunner` define a máquina de estados base para qualquer jogo:

1. `IDLE`: instância criada, aguardando abertura do lobby.
2. `LOBBY`: inscrições abertas para espectadores.
3. `RUNNING`: partida ativa, processando rodadas e interações.
4. `PAUSED`: execução temporariamente suspensa pelo criador.
5. `FINISHED` / `CANCELLED`: encerramento normal ou cancelamento manual.

## Primeiro jogo planejado: Dança das Cadeiras (_Musical Chairs_)

> **Status na Fase 0:** apenas reservado no contrato `gameTypeSchema` (`"musical-chairs"`). **Nenhuma regra do jogo está implementada na Fase 0.**

Na fase apropriada, o módulo de Dança das Cadeiras implementará:

- Entrada de espectadores via comando de chat ou presente configurado.
- Fases de rodada (música tocando / disputa por cadeiras disponíveis).
- Eliminação de jogadores excedentes ao fim de cada rodada até restar um vencedor.
- Emissão de eventos visuais estruturados para animação no `apps/game-overlay`.
