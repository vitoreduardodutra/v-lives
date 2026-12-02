# Roadmap Incremental — V-Lives

O desenvolvimento da **V-Lives** é conduzido por fases pequenas, testáveis e revisadas antes do avanço para a etapa seguinte.

Este documento registra o estado real da implementação. A existência de contratos, interfaces ou componentes de demonstração não significa que uma integração ou funcionalidade esteja concluída.

## Fase 0 — Fundação e Estruturação do Projeto (Concluída)

- Monorepo `pnpm` + Turborepo com TypeScript estrito.
- Pacotes base (`shared`, `game-contracts`, `game-engine`, `tiktok-integration`, `config` e `ui`).
- Aplicações iniciais (`apps/web`, `apps/api` com `/health` e `apps/game-overlay` com cena Phaser de demonstração).
- PostgreSQL 16, Docker Compose e configuração inicial do Prisma.
- Documentação arquitetural, ADRs, testes e pipeline inicial de CI.

## Fase 1 — Autenticação, Banco Inicial e Painel Base (Em consolidação)

### Etapas concluídas

- **Fase 1.1 — Cliente HTTP:** centralização da comunicação do frontend com a API.
- **Fase 1.2 — Autenticação no frontend:** integração dos fluxos de cadastro, login, logout e consulta da sessão.
- **Fase 1.3 — Proteção de rotas:** proteção das páginas autenticadas e redirecionamento de usuários sem sessão.
- Persistência inicial com `User`, `Account` e `Session`.
- Autenticação no backend com hash de senha, sessão persistida e revogação no logout.
- Perfis de acesso `ADMIN` e `USER`, com proteção de rotas administrativas.
- Configuração e validação de variáveis de ambiente, CORS e origem confiável.
- Estado de indisponibilidade da API no frontend, com possibilidade de tentar novamente.

### Etapa atual

**Fase 1.4 — Consolidação, Segurança e Qualidade**

- Consolidar configuração, segurança e consistência entre HTTP e WebSocket.
- Revisar a experiência do frontend sem descaracterizar a identidade visual aprovada.
- Ampliar testes unitários, de integração e E2E, além de acompanhar a cobertura.
- Fortalecer o pipeline de CI com validação do Prisma, formatação, testes, cobertura e build.
- Atualizar roadmap, arquitetura, banco de dados, desenvolvimento, eventos WebSocket, changelog e ADRs.
- Executar a validação final do projeto e revisar todas as alterações locais antes de encerrar a fase.

**Critério de conclusão:** documentação coerente com a implementação, verificações locais aprovadas, revisão das alterações concluída e autorização explícita antes de commit e push.

## Fase 2 — Integração TikTok Desacoplada (Planejada)

- Implementar e validar a integração real por meio dos providers previstos (`TikTokLiveConnectorProvider` e/ou `EulerStreamProvider`).
- Persistir conexões de transmissão por meio de `StreamConnection`.
- Desenvolver a interface de conexão e gerenciamento de transmissões no painel web.
- Integrar o `MockTikTokProvider` ao fluxo da aplicação para simulação em ambiente de desenvolvimento.
- Normalizar e encaminhar eventos recebidos da transmissão sem acoplar o domínio do jogo ao provider utilizado.

**Estado atual:** existe uma abstração de providers e um provider Mock isolado. Os providers reais ainda são placeholders e a integração com a API e o motor de partidas não está concluída.

## Fase 3 — Motor de Partidas e Primeiro Jogo (Dança das Cadeiras) (Planejada)

- Implementar as regras da **Dança das Cadeiras** como módulo independente em `@vlives/game-engine`.
- Desenvolver a orquestração de partidas, jogadores, configurações e eventos.
- Evoluir a persistência para contemplar `GameSession`, `Player`, `GameSettings` e `GameEvent`.
- Implementar o ciclo de vida completo das partidas, incluindo lobby, execução, pausas, rodadas, eliminações e encerramento.
- Sincronizar o estado real das partidas via Socket.IO.
- Integrar os eventos do jogo ao `apps/game-overlay`.
- Desenvolver a apresentação visual do jogo no overlay, incluindo jogadores, cadeiras, animações e eliminações.

**Estado atual:** existem contratos, uma estrutura inicial de motor de jogos, gateway Socket.IO e uma sessão de demonstração em memória. A demonstração ainda não implementa as regras reais do jogo, persistência de partidas ou sincronização completa do estado.

## Fase 4 — Economia de Presentes, Polimento e Produção (Planejada)

- Implementar o mapeamento customizável de presentes (`GiftMapping`).
- Integrar eventos de presentes às mecânicas e regras dos jogos.
- Evoluir observabilidade, monitoramento e tratamento de falhas.
- Realizar hardening de segurança e preparação para produção.
- Estruturar pipeline de deploy e infraestrutura de produção.
- Expandir o motor para suportar novos jogos independentes.

---

## Diretriz de evolução

Cada fase deve ser concluída com implementação, testes, documentação e revisão das alterações correspondentes.

Funcionalidades futuras não devem ser consideradas concluídas apenas por possuírem contratos, interfaces, mocks ou componentes demonstrativos. Integrações reais e fluxos completos precisam ser implementados e validados antes de serem marcados como concluídos.
