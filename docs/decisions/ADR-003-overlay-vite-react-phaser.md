# ADR-003: Game Overlay com Vite, React e Phaser

- **Status:** Aceita
- **Data:** 2026-11-29

## Contexto

O overlay exibido nas transmissões ao vivo exige renderização gráfica fluida em Canvas/WebGL (avatares, cadeiras, efeitos e animações), além de inicialização rápida para preview local e captura em softwares de streaming.

## Decisão

Construir o `apps/game-overlay` com **Vite (`^8.4.0`)**, **React (`^19.3.1`)** e **Phaser (`^4.2.1`)**, isolando o ciclo de vida do `Phaser.Game` em um componente wrapper (`PhaserStage`) e mantendo as cenas em módulos dedicados (`DemoOverlayScene`).

## Consequências

- **Positivas:** hot reload rápido no desenvolvimento, bundle otimizado e separação limpa entre camada React (HUD/estado de conexão) e cena Phaser (renderização 2D).
- **Cuidados:** destruição explícita da instância `Phaser.Game` no cleanup do `useEffect` para evitar vazamentos durante StrictMode/HMR.

## Fontes técnicas consultadas

- Context7 (`/websites/phaser_io` e `/phaserjs/phaser`): configuração de `Phaser.Game`, `Phaser.Scale.FIT`, `Phaser.Scale.CENTER_BOTH` e ciclo de vida de `Phaser.Scene`.
