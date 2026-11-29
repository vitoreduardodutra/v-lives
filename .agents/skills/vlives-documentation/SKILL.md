---
name: vlives-documentation
description: Padroniza a criação e atualização de documentação técnica em português brasileiro, ADRs e changelog na V-Lives. Use ao concluir entregas, alterar contratos, modelos de dados ou arquitetura.
---

# V-Lives Documentation Skill

Use esta skill sempre que precisar registrar decisões arquiteturais, atualizar guias ou documentar alterações de fase.

## Mapa de sincronização código <-> documentação

- **Novo contrato ou evento Socket.IO** (`packages/game-contracts`): atualizar `docs/WEBSOCKET_EVENTS.md`.
- **Alteração no schema Prisma** (`prisma/schema.prisma`): atualizar `docs/DATABASE.md`.
- **Mudança de fluxo de setup, portas ou scripts** (`package.json`, `docker-compose.yml`): atualizar `README.md` e `docs/DEVELOPMENT.md`.
- **Decisão estrutural ou troca/escolha de biblioteca**: criar novo ADR numerado em `docs/decisions/ADR-XXX-titulo.md` citando fontes oficiais consultadas (via Context7 quando aplicável).
- **Entrega concluída**: registrar resumo na seção `[Unreleased]` de `CHANGELOG.md`.

## Padrão editorial

- Escrever toda documentação em **português brasileiro** claro e objetivo.
- Documentar apenas comportamento, versões e comandos realmente verificados no repositório.
- Usar caminhos relativos clicáveis ao referenciar outros arquivos do projeto.
