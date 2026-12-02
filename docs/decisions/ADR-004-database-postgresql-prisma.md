# ADR-004: Persistência com PostgreSQL 16 e Prisma ORM 7

- **Status:** Aceita
- **Data:** 2026-11-29

## Contexto

A plataforma precisa de persistência relacional confiável para usuários, contas de autenticação e sessões, além de oferecer uma base para futuras conexões de transmissão, partidas, jogadores, configurações, mapeamento de presentes e histórico de eventos.

A implementação da persistência deve acompanhar a evolução incremental do domínio, evitando criar modelos e relacionamentos especulativos antes da definição funcional de cada fase.

## Decisão

Utilizar **PostgreSQL 16** via Docker Compose para desenvolvimento local e **Prisma ORM (`7.10.1`)** para acesso e gerenciamento do banco de dados.

A configuração do Prisma utiliza:

- `prisma.config.ts` como configuração central do Prisma 7.
- `prisma/schema.prisma` como definição do schema.
- `prisma/migrations/` para migrations versionadas.
- `apps/api/src/database/generated/prisma` como diretório do Prisma Client gerado, fora de `node_modules`.
- `PrismaPg` como adapter PostgreSQL utilizado pelo backend.

A versão `8.0.0-rc.36` foi evitada por ser pré-lançamento (_release candidate_).

## Estado da implementação

A persistência atualmente contempla:

- `User`: usuários da plataforma, com perfis `ADMIN` e `USER`.
- `Account`: contas de autenticação vinculadas aos usuários.
- `Session`: sessões autenticadas persistidas, com expiração e revogação.

O backend utiliza o Prisma Client por meio de `PrismaService`, integrado ao módulo de banco de dados da API.

As entidades de domínio relacionadas a conexões de transmissão, partidas, jogadores, configurações e eventos permanecem planejadas para suas respectivas fases.

## Consequências

- **Positivas:** configuração explícita da conexão em `prisma.config.ts`, integração com pnpm workspaces, persistência de identidade e sessões e suporte a migrations incrementais.
- **Cuidados:** executar `pnpm db:generate` após alterações relevantes no schema e validar as migrations antes de integrá-las.
- **Organização:** manter o Prisma Client gerado no diretório da API, sem versionar os arquivos gerados.
- **Evolução:** introduzir novos modelos somente quando suas responsabilidades e relações estiverem definidas na fase correspondente.

## Fontes técnicas consultadas

- Context7 (`/websites/prisma_io`): configuração oficial de `prisma.config.ts` e `prisma/schema.prisma` no Prisma 7 para PostgreSQL.
