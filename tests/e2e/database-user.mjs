import { pathToFileURL } from "node:url";
import { resolve } from "node:path";

const LOCAL_DATABASE = {
  hosts: ["localhost", "127.0.0.1", "[::1]"],
  name: "vlives_e2e",
  port: "5433",
};
const CI_DATABASE = {
  hosts: ["localhost"],
  name: "vlives_ci",
  port: "5432",
};
const ALLOWED_SEARCHES = ["", "?schema=public"];

export function getE2eDatabaseUrl(environment = process.env) {
  const connectionString = environment["E2E_DATABASE_URL"];

  if (typeof connectionString !== "string" || connectionString.length === 0) {
    throw new Error("E2E_DATABASE_URL must be set; DATABASE_URL is not used as a fallback.");
  }

  const isCi = Boolean(environment["CI"]);
  const target = isCi ? CI_DATABASE : LOCAL_DATABASE;

  if (connectionString !== connectionString.trim() || /%(?![0-9a-f]{2})/i.test(connectionString)) {
    throw new Error("E2E_DATABASE_URL must use a canonical PostgreSQL URL.");
  }

  let url;

  try {
    url = new URL(connectionString);
    decodeURIComponent(url.username);
    decodeURIComponent(url.password);
  } catch {
    throw new Error("E2E_DATABASE_URL must be a valid PostgreSQL URL.");
  }

  const questionMarkIndex = connectionString.indexOf("?");
  const rawSearch = questionMarkIndex === -1 ? "" : connectionString.slice(questionMarkIndex);

  if (
    !["postgres:", "postgresql:"].includes(url.protocol) ||
    !target.hosts.includes(url.hostname) ||
    url.port !== target.port ||
    url.pathname !== `/${target.name}` ||
    url.username.length === 0 ||
    url.password.length === 0 ||
    url.hash.length > 0 ||
    !ALLOWED_SEARCHES.includes(rawSearch) ||
    url.href !== connectionString
  ) {
    throw new Error(
      `E2E_DATABASE_URL must target ${target.name} on an approved local host and port without extra connection parameters.`,
    );
  }

  return connectionString;
}

async function runDatabaseUserOperation(arguments_) {
  const databaseUrl = getE2eDatabaseUrl(process.env);
  process.env["DATABASE_URL"] = databaseUrl;

  const [action, email, registeredUserId, ...extraArguments] = arguments_;

  if (action === "validate-url" && arguments_.length === 1) {
    return;
  }

  if (
    !email ||
    extraArguments.length > 0 ||
    (action !== "assert-email-absent" && action !== "cleanup") ||
    (action === "assert-email-absent" && registeredUserId !== undefined)
  ) {
    throw new Error("Invalid E2E database user operation.");
  }

  const { PrismaService } = await import("../../apps/api/dist/database/prisma.service.js");
  const prisma = new PrismaService();

  try {
    await prisma.$connect();

    if (action === "assert-email-absent") {
      const existingUser = await prisma.user.findUnique({
        where: { email },
        select: { id: true },
      });

      if (existingUser) {
        throw new Error("Generated E2E email already exists; refusing to continue.");
      }
    } else {
      const user = registeredUserId
        ? await prisma.user.findUnique({
            where: { id: registeredUserId },
            select: { id: true, email: true },
          })
        : await prisma.user.findUnique({
            where: { email },
            select: { id: true, email: true },
          });

      if (!user) {
        if (registeredUserId) {
          throw new Error("Registered E2E user was not found during cleanup.");
        }
      } else {
        if (user.email !== email) {
          throw new Error("Registered E2E user does not match the generated email.");
        }

        const deletion = await prisma.user.deleteMany({
          where: { id: user.id },
        });

        if (deletion.count !== 1) {
          throw new Error("Expected to delete exactly the E2E user created by this run.");
        }
      }
    }
  } finally {
    await prisma.$disconnect();
  }
}

const scriptPath = process.argv[1] ? resolve(process.argv[1]) : "";
const isDirectExecution =
  scriptPath.length > 0 && import.meta.url === pathToFileURL(scriptPath).href;

if (isDirectExecution) {
  await runDatabaseUserOperation(process.argv.slice(2));
}
