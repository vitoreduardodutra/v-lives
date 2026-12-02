# Guia de Desenvolvimento — V-Lives

## Requisitos de ambiente

- **Node.js:** `>= 22.13.0`
- **pnpm:** `>= 10.0.0` (testado com `12.21.0`)
- **Docker Desktop / Docker Engine:** com Docker Compose para o PostgreSQL local
- **Git**

## Setup inicial

```powershell
# 1. Instalar todas as dependências do monorepo
pnpm install

# 2. Criar o arquivo .env sem sobrescrever um arquivo existente
if (-not (Test-Path -LiteralPath '.env')) {
  Copy-Item -LiteralPath '.env.example' -Destination '.env'
} else {
  Write-Output '.env já existe e não será sobrescrito.'
}

# 3. Configurar o .env antes de continuar
# Defina POSTGRES_PASSWORD para o PostgreSQL local.
# DATABASE_URL é a URL de conexão usada pelo Prisma; alinhe credenciais, host,
# porta e banco com as configurações do serviço local.
# SESSION_SECRET é a chave da sessão da API, obrigatória fora de testes.
# Use uma chave hexadecimal aleatória de 64 caracteres e mantenha-a privada.

# 4. Subir o PostgreSQL local
docker compose up -d

# 5. Validar o schema e gerar o Prisma Client
pnpm db:validate
pnpm db:generate

# 6. Aplicar as migrations no banco local
pnpm db:migrate
```

## Scripts principais (raiz)

| Comando                 | Descrição                                                                            |
| ----------------------- | ------------------------------------------------------------------------------------ |
| `pnpm dev`              | Executa `apps/web`, `apps/api` e `apps/game-overlay` em paralelo via Turborepo       |
| `pnpm build`            | Compila todos os pacotes e aplicações respeitando a ordem de dependências (`^build`) |
| `pnpm lint`             | Executa ESLint em todo o monorepo                                                    |
| `pnpm typecheck`        | Executa `tsc --noEmit` em todos os workspaces TypeScript                             |
| `pnpm test`             | Executa os testes unitários (Vitest) de cada pacote e app                            |
| `pnpm test:integration` | Executa a suíte de integração entre pacotes em `tests/integration/`                  |
| `pnpm test:e2e`         | Executa os testes End-to-End com Playwright em `tests/e2e/`                          |
| `pnpm test:coverage`    | Executa os testes com cobertura por meio de `scripts/test-coverage.mjs`              |
| `pnpm format`           | Verifica a formatação com Prettier                                                   |
| `pnpm format:write`     | Formata os arquivos com Prettier                                                     |
| `pnpm db:validate`      | Valida o `prisma/schema.prisma`                                                      |
| `pnpm db:generate`      | Gera o Prisma Client                                                                 |
| `pnpm db:migrate`       | Aplica migrations locais com `prisma migrate dev`                                    |

## Portas padrão

- `apps/web`: `http://localhost:3000`
- `apps/api`: `http://localhost:3002` (`/health`)
- `apps/game-overlay`: `http://localhost:5173`
- PostgreSQL: `localhost:5433`

## Testes E2E

Os testes E2E exigem um banco exclusivo chamado `vlives_e2e`. Eles não usam
automaticamente `DATABASE_URL`: configure `E2E_DATABASE_URL` no `.env` com uma
URL PostgreSQL local para esse banco. O preflight exige protocolo PostgreSQL,
host `localhost`, `127.0.0.1` ou `[::1]`, porta `5433` e banco `vlives_e2e`.
No CI, exige host `localhost`, porta `5432` e o banco efêmero `vlives_ci`.
Somente o parâmetro `schema=public` é aceito; outros parâmetros de query,
incluindo opções de host ou porta, são rejeitados. Não há fallback para
`DATABASE_URL`, e bancos de desenvolvimento ou produção não podem ser usados.

No ambiente local, confira se `vlives_e2e` ainda não existe antes de criá-lo.
Com os valores padrão do Docker Compose:

```powershell
docker compose exec postgres psql -U vlives -d postgres -tAc "SELECT datname FROM pg_database WHERE datname = 'vlives_e2e';"
docker compose exec postgres createdb -U vlives vlives_e2e
```

Execute o segundo comando somente se a consulta não retornar `vlives_e2e`.
Se `POSTGRES_USER` tiver sido personalizado, use esse usuário nos comandos.
Configure `E2E_DATABASE_URL` para `localhost:5433/vlives_e2e`, sem reutilizar a
URL do banco de desenvolvimento ou de produção. Use uma URL PostgreSQL completa
com usuário e senha locais e, se necessário, somente o parâmetro
`?schema=public`.

Antes de qualquer migration ou conexão da API, o Playwright executa o mesmo
preflight usado pelo helper de dados E2E. Somente após a validação, `migrate
deploy` e a API própria recebem a URL validada; a API existente não é reutilizada.
O helper também exige e valida `E2E_DATABASE_URL` quando executado diretamente,
sem usar `DATABASE_URL` como alternativa.

O teste de cadastro remove, em `finally`, somente o usuário criado naquela
execução, identificado pelo ID da resposta ou pelo e-mail aleatório após
confirmar que ele não existia antes do cadastro. As relações `Account` e
`Session` são removidas pela cascata definida no Prisma. Isso não substitui o
isolamento: nunca configure E2E para apontar ao banco de desenvolvimento ou
produção. A suíte E2E local foi validada anteriormente nesta sessão com
`pnpm test:e2e`: os 5 cenários Playwright passaram, sem falhas ou testes
ignorados; os 14 testes de validação da URL também passaram. A execução utilizou
o banco dedicado `vlives_e2e`, aplicou as três migrations existentes e confirmou
a limpeza dos usuários sintéticos. Esses resultados são da execução anterior e
não foram revalidados durante revisões documentais. A execução remota do
workflow do GitHub Actions ainda precisa ser confirmada.
