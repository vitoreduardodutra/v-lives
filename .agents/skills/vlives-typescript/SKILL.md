---
name: vlives-typescript
description: Define práticas estritas de TypeScript, validação com Zod, imports ESM/NodeNext e higiene de tipagem no monorepo V-Lives. Use ao escrever ou revisar código TypeScript em apps e packages.
---

# V-Lives TypeScript Skill

Use esta skill ao criar, refatorar ou depurar código TypeScript no monorepo.

## Regras práticas de tipagem

1. **Compatibilidade com flags estritas do monorepo:**
   - `exactOptionalPropertyTypes: true`: ao aceitar propriedades opcionais em objetos tipados, não passe `undefined` explicitamente a menos que o tipo permita `| undefined`.
   - `noUncheckedIndexedAccess: true`: trate acessos a arrays e dicionários como potencialmente `undefined`.
   - `consistent-type-imports`: use `import type` para tipos; exceção obrigatória para classes injetadas via DI no NestJS (`@Injectable`, controllers e gateways), que precisam de import de valor em runtime por causa do `emitDecoratorMetadata`.
2. **Imports relativos em pacotes NodeNext:**
   - Em `packages/*` e `apps/api`, use extensão `.js` nos imports relativos TypeScript (ex.: `import { loadApiEnv } from "../config/env.js"`).
3. **Validação de fronteiras com Zod:**
   - Nunca faça type assertion (`as Foo`) em dados de entrada HTTP, WebSocket, env ou eventos externos; valide com schemas `zod` e reutilize `parseEnv` de `@vlives/shared`.
4. **Sem supressões permissivas:**
   - Proibido usar `@ts-ignore`, `@ts-nocheck` ou `any` implícito/injustificado.
