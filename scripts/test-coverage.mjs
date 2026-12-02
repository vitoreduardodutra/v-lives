import { spawnSync } from "node:child_process";
import path from "node:path";

const root = process.cwd();
const pnpmExecutable = process.env.npm_execpath;
if (!pnpmExecutable) {
  throw new Error("npm_execpath nao foi definido pelo pnpm.");
}

const packages = [
  "apps/api",
  "apps/web",
  "apps/game-overlay",
  "packages/shared",
  "packages/game-contracts",
  "packages/game-engine",
  "packages/tiktok-integration",
  "packages/ui",
];

const commonArgs = [
  "exec",
  "vitest",
  "run",
  "--coverage.enabled",
  "--coverage.provider=v8",
  "--coverage.reporter=text",
  "--coverage.reporter=html",
  "--coverage.reporter=lcov",
  "--coverage.include=src/**/*.{ts,tsx}",
  "--coverage.exclude=**/*.test.{ts,tsx}",
  "--coverage.exclude=**/*.spec.{ts,tsx}",
  "--coverage.exclude=**/*.d.ts",
  "--coverage.exclude=**/database/generated/**",
  "--coverage.exclude=**/node_modules/**",
  "--coverage.exclude=**/dist/**",
  "--coverage.exclude=src/index.ts",
];

const failures = [];

function runCoverage(label, args, reportDirectory) {
  console.log(`\n${"=".repeat(72)}`);
  console.log(`Cobertura: ${label}`);
  console.log(`Relatorio: ${reportDirectory}`);
  console.log("=".repeat(72));

  const result = spawnSync(
    pnpmExecutable,
    [...args, `--coverage.reportsDirectory=${reportDirectory}`],
    {
      cwd: root,
      stdio: "inherit",
    },
  );

  if (result.error) {
    console.error(`Erro ao iniciar ${label}:`, result.error);
    failures.push(label);
    return;
  }

  if (result.status !== 0) {
    failures.push(label);
    console.error(`Falha na cobertura: ${label}`);
  }
}

for (const packagePath of packages) {
  const reportDirectory = path.join(root, "coverage", "unit", packagePath.replaceAll("/", "-"));

  runCoverage(
    packagePath,
    [
      "--dir",
      packagePath,
      ...commonArgs,
      ...(packagePath === "packages/game-engine" ? ["--coverage.exclude=src/contracts.ts"] : []),
    ],
    reportDirectory,
  );
}

runCoverage(
  "tests/integration",
  [
    "exec",
    "vitest",
    "run",
    "--config",
    "tests/integration/vitest.config.mts",
    "--coverage.enabled",
    "--coverage.provider=v8",
    "--coverage.reporter=text",
    "--coverage.reporter=html",
    "--coverage.reporter=lcov",
    "--coverage.include=packages/game-engine/src/**/*.{ts,tsx}",
    "--coverage.include=packages/tiktok-integration/src/**/*.{ts,tsx}",
    "--coverage.exclude=**/index.ts",
    "--coverage.exclude=packages/game-engine/src/contracts.ts",
    "--coverage.exclude=**/*.test.{ts,tsx}",
    "--coverage.exclude=**/*.spec.{ts,tsx}",
    "--coverage.exclude=**/*.d.ts",
    "--coverage.exclude=**/database/generated/**",
    "--coverage.exclude=**/node_modules/**",
    "--coverage.exclude=**/dist/**",
  ],
  path.join(root, "coverage", "integration"),
);

console.log(`\n${"=".repeat(72)}`);

if (failures.length > 0) {
  console.error("Cobertura concluida com falhas:");
  for (const failure of failures) {
    console.error(`- ${failure}`);
  }
  process.exitCode = 1;
} else {
  console.log("Cobertura concluida com sucesso em todos os pacotes.");
}
