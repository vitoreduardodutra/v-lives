# Guia de Contribuição — V-Lives

Obrigado por contribuir com a **V-Lives**. Este repositório é desenvolvido de forma incremental e estruturada, com foco em qualidade, clareza arquitetural e colaboração segura entre humanos e agentes de IA.

## Fluxo de desenvolvimento

1. Verifique os pré-requisitos no [README.md](./README.md) e leia o [AGENTS.md](./AGENTS.md).
2. Trabalhe sempre dentro do escopo da fase atual descrita em [docs/ROADMAP.md](./docs/ROADMAP.md).
3. Crie branches curtas e objetivas a partir da branch principal (ex.: `feat/fase-1-auth`, `fix/health-check`, `docs/adr-websocket`).

## Padrões obrigatórios antes de abrir Pull Request

Execute localmente e garanta aprovação sem avisos ocultos:

```bash
pnpm format
pnpm lint
pnpm typecheck
pnpm test
pnpm build
```

Quando a mudança afetar fluxos entre aplicações ou interface, execute também:

```bash
pnpm test:integration
pnpm test:e2e
```

## Convenções de commits

Adote o padrão **Conventional Commits**:

- `feat:` nova funcionalidade
- `fix:` correção de bug
- `docs:` atualização de documentação ou ADRs
- `chore:` manutenção de dependências, build ou tooling
- `test:` adição ou ajuste de testes
- `refactor:` refatoração sem alteração de comportamento

## Documentação e ADRs

- Toda decisão arquitetural significativa deve ser registrada em `docs/decisions/`.
- Atualize o `CHANGELOG.md` na seção `[Unreleased]` para mudanças relevantes.
