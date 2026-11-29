# Guia de Desenvolvimento — V-Lives

## Requisitos de ambiente

- **Node.js:** `>= 22.13.0`
- **pnpm:** `>= 10.0.0` (testado com `12.21.0`)
- **Docker Desktop / Docker Engine:** com Docker Compose para o PostgreSQL local
- **Git**

## Setup inicial

```bash
# 1. Instalar todas as dependências do monorepo
pnpm install

# 2. Criar arquivo .env local a partir do exemplo
cp .env.example .env

# 3. Gerar client do Prisma
pnpm db:generate

# 4. Subir PostgreSQL local
docker compose up -d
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
| `pnpm format`           | Verifica formatação com Prettier                                                     |
| `pnpm db:validate`      | Valida o `prisma/schema.prisma`                                                      |
| `pnpm db:generate`      | Gera o Prisma Client                                                                 |

## Portas padrão

- `apps/web`: `http://localhost:3000`
- `apps/api`: `http://localhost:3001` (`/health`)
- `apps/game-overlay`: `http://localhost:5173`
- PostgreSQL: `localhost:5432`
