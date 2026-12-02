# Banco de Dados — PostgreSQL & Prisma ORM

## PostgreSQL e configuração do Prisma

- **Banco de dados:** PostgreSQL 16 (`postgres:16-alpine`) via [docker-compose.yml](../docker-compose.yml). O serviço `postgres` publica a porta local `5433` por padrão, exige `POSTGRES_PASSWORD` e possui volume persistente.
- **ORM:** Prisma 7 (`7.10.1`).
- **Configuração:** [prisma.config.ts](../prisma.config.ts), na raiz do repositório, carrega as variáveis do `.env`, define a URL de conexão e aponta para o schema e as migrations.
- **Schema:** [prisma/schema.prisma](../prisma/schema.prisma).
- **Migrations versionadas:** [prisma/migrations/](../prisma/migrations/).
- **Prisma Client gerado:** `apps/api/src/database/generated/prisma`, conforme definido no generator do schema.

## Modelos implementados

O schema e as migrations atuais implementam `User`, `Account` e `Session`, além do enum `UserRole`.

### User

Mapeado para a tabela `users`. Possui `id` como chave primária gerada com `cuid()`, `email` único, `name` opcional, `role` com valor padrão `USER` e timestamps `createdAt` e `updatedAt`. Um usuário pode ter várias contas (`Account`) e sessões (`Session`).

### Account

Mapeado para `accounts`. Possui `id` como chave primária; cada conta pertence a um usuário e contém `provider`, `providerAccountId` e `passwordHash` opcional, além de timestamps.

- A combinação de `provider` e `providerAccountId` possui restrição de unicidade.
- `userId` possui índice e chave estrangeira para `users`.
- A exclusão do usuário remove as contas relacionadas em cascata.
- Para o provedor `credentials`, `passwordHash` armazena o hash da senha; a senha original não é persistida.
- O login implementado utiliza e-mail e senha; provedores externos ainda não estão integrados.

### Session

Mapeado para `sessions`. Possui `id` como chave primária; cada sessão pertence a um usuário e contém `expiresAt`, `revokedAt` opcional e `createdAt`.

- Há índices em `(userId, revokedAt)` e `expiresAt`.
- `userId` é chave estrangeira para `users`; a exclusão do usuário remove suas sessões em cascata.
- A autenticação usa o ID da sessão no claim `jti` do JWT e verifica no PostgreSQL se a sessão existe, não expirou e não foi revogada.
- O logout registra a revogação em `revokedAt`; a duração padrão da sessão é de sete dias.

### UserRole

Enumeração usada pelo campo `User.role`, com os valores `ADMIN` e `USER`. Novos usuários recebem `USER` por padrão; a autorização é validada no backend.

## Integração com NestJS

`PrismaModule` registra e exporta `PrismaService`. O módulo da aplicação e o módulo de autenticação importam `PrismaModule`, permitindo injetar `PrismaService` nos serviços que acessam o banco.

`PrismaService` estende o `PrismaClient` gerado, cria um adapter `PrismaPg` de `@prisma/adapter-pg` com `DATABASE_URL` e conecta/desconecta ao inicializar e encerrar o módulo NestJS, respectivamente.

## Comandos e processo de migrations

Os scripts disponíveis na raiz são:

| Comando                | Descrição                                                                     |
| ---------------------- | ----------------------------------------------------------------------------- |
| `docker compose up -d` | Inicia o PostgreSQL local                                                     |
| `pnpm db:validate`     | Valida o schema Prisma                                                        |
| `pnpm db:generate`     | Gera o Prisma Client                                                          |
| `pnpm db:migrate`      | Executa `prisma migrate dev` para criar/aplicar migrations em desenvolvimento |
| `pnpm db:studio`       | Abre o Prisma Studio                                                          |

Para alterar o banco, atualize `prisma/schema.prisma`, valide o schema, aplique a migration no ambiente local com `pnpm db:migrate` e gere o cliente com `pnpm db:generate`. As migrations resultantes ficam versionadas em `prisma/migrations/`. `prisma migrate dev` é destinado ao desenvolvimento; não é um comando de aplicação de migrations de produção.

## Entidades planejadas

As entidades abaixo **não existem no schema nem nas migrations atuais**. São previstas para implementação incremental nas fases correspondentes:

| Entidade             | Finalidade planejada                                                                 | Fase prevista   |
| -------------------- | ------------------------------------------------------------------------------------ | --------------- |
| **StreamConnection** | Configuração e estado da conexão da live do criador e provider selecionado.          | Fase 2          |
| **GameSession**      | Instância de uma partida executada durante uma transmissão.                          | Fase 3          |
| **Player**           | Participante registrado em uma partida, com identificação e estado no jogo.          | Fase 3          |
| **GameSettings**     | Parâmetros configuráveis por criador e jogo.                                         | Fase 3          |
| **GiftMapping**      | Mapeamento de presentes do TikTok para ações ou vantagens dentro de um jogo.         | Fase 4          |
| **GameEvent**        | Registro de eventos relevantes de uma partida, como entrada, eliminação ou presente. | Fase 3 / Fase 4 |

Não criar modelos ou relacionamentos dessas entidades antes de suas responsabilidades e relações serem definidas na fase correspondente. Ao introduzir novos modelos ou alterar os existentes, manter o schema, as migrations versionadas e esta documentação coerentes.
