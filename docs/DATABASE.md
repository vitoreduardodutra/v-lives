# Banco de Dados — PostgreSQL & Prisma ORM

## Configuração na Fase 0

- **SGBD:** PostgreSQL 16 (`postgres:16-alpine`) provisionado via [docker-compose.yml](../docker-compose.yml).
- **ORM:** Prisma (`7.10.1`) configurado com [prisma.config.ts](../prisma.config.ts) e [prisma/schema.prisma](../prisma/schema.prisma).
- **Escopo atual:** apenas a estrutura inicial para futuras migrations e o modelo base mínimo `User` (`users`), sem implementar todo o domínio de negócio antecipadamente.

## Entidades previstas para o domínio da V-Lives

As entidades abaixo compõem o desenho planejado para implementação incremental a partir da Fase 1:

| Entidade             | Papel previsto no domínio                                                                                              | Fase prevista          |
| -------------------- | ---------------------------------------------------------------------------------------------------------------------- | ---------------------- |
| **User**             | Usuário administrador/criador que acessa o painel web.                                                                 | Fase 0 (base) / Fase 1 |
| **Account**          | Vínculos de autenticação/provedores OAuth ou credenciais associadas ao `User`.                                         | Fase 1                 |
| **StreamConnection** | Configuração e estado da conexão de live do criador (handle `@uniqueId`, provider selecionado).                        | Fase 2                 |
| **GameSession**      | Instância de uma partida executada durante uma transmissão (`gameType`, `status`, timestamps).                         | Fase 3                 |
| **Player**           | Participante registrado em uma `GameSession` (identificador do espectador no TikTok, nome exibido, estado na partida). | Fase 3                 |
| **GameSettings**     | Parâmetros configuráveis por criador/jogo (ex.: número máximo de jogadores, duração de rodada).                        | Fase 3                 |
| **GiftMapping**      | Mapeamento de presentes do TikTok (ID/nome/valor) para ações ou vantagens dentro de um jogo.                           | Fase 4                 |
| **GameEvent**        | Registro auditável de eventos relevantes ocorridos em uma `GameSession` (entrada, eliminação, presente).               | Fase 3 / Fase 4        |

## Diretrizes para migrations futuras

1. Não criar relacionamentos especulativos antes da definição funcional da respectiva fase.
2. Toda alteração no `prisma/schema.prisma` deve ser acompanhada de migration nomeada (`pnpm db:migrate --name <descricao>`) e atualização deste documento.
3. Os artefatos gerados em `prisma/generated/` são ignorados pelo Git e gerados via `pnpm db:generate`.

## Fase 1 - Usuários e autenticação

A Fase 1 introduz os modelos `User` e `Account`.

- `User`: representa o usuário administrativo que acessa o painel.
- `Account`: representa uma conta de autenticação vinculada a um usuário.
- A combinação de `provider` e `providerAccountId` é única.
- O campo `passwordHash` armazena o hash da senha para contas do provedor `credentials`. A senha original nunca deve ser persistida.
- A relação entre `User` e `Account` utiliza exclusão em cascata.
- O login inicial utiliza e-mail e senha. Provedores externos ficam preparados para implementação futura, sem integração nesta etapa.

A criação e alteração dessas entidades deve ser acompanhada de migrations versionadas.
### Perfis de acesso

O modelo `User` possui o campo `role`, com os seguintes valores:

- `ADMIN`: acesso às funcionalidades administrativas internas da plataforma.
- `USER`: acesso normal aos recursos disponibilizados aos usuários.

Novos cadastros recebem automaticamente o perfil `USER`.
A atribuição de `ADMIN` é restrita ao processo seguro de inicialização
administrativa ou a operações administrativas autorizadas.

O perfil é validado no backend. A interface não é responsável por
garantir a segurança das permissões.

### Sessões autenticadas

O modelo `Session` registra as sessões autenticadas dos usuários.

- Cada sessão pertence a um `User`.
- `expiresAt` determina a validade máxima da sessão.
- `revokedAt` registra quando uma sessão foi revogada.
- O JWT identifica a sessão pelo campo `jti`.
- O backend valida a existência, a validade e a revogação da sessão no PostgreSQL.
- O logout revoga a sessão no banco e limpa o cookie do cliente.
- A duração padrão de uma sessão é de sete dias.
- A exclusão de um usuário remove suas sessões em cascata.

O token JWT, por si só, não garante uma sessão ativa: a sessão correspondente
precisa existir e estar válida no banco de dados.
