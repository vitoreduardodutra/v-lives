import { existsSync } from "node:fs";
import path from "node:path";

const MIN_NODE_MAJOR = 22;
const MIN_NODE_MINOR = 13;

function checkNodeVersion() {
  const [majorStr, minorStr] = process.versions.node.split(".");
  const major = Number(majorStr);
  const minor = Number(minorStr);

  if (major < MIN_NODE_MAJOR || (major === MIN_NODE_MAJOR && minor < MIN_NODE_MINOR)) {
    throw new Error(
      `Node.js >= ${MIN_NODE_MAJOR}.${MIN_NODE_MINOR}.0 required. Found: ${process.versions.node}`,
    );
  }
}

function checkRequiredFiles() {
  const requiredPaths = [
    "package.json",
    "pnpm-workspace.yaml",
    "turbo.json",
    "tsconfig.base.json",
    "docker-compose.yml",
    "prisma/schema.prisma",
    ".env.example",
    "AGENTS.md",
  ];

  for (const relativePath of requiredPaths) {
    if (!existsSync(path.resolve(relativePath))) {
      throw new Error(`Missing required file: ${relativePath}`);
    }
  }
}

checkNodeVersion();
checkRequiredFiles();
console.log(`V-Lives environment check passed (Node ${process.versions.node}).`);
