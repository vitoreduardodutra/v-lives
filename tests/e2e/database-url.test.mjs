import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { test } from "node:test";
import { fileURLToPath } from "node:url";
import { getE2eDatabaseUrl } from "./database-user.mjs";

const localUrl = "postgresql://vlives:placeholder@localhost:5433/vlives_e2e?schema=public";
const ciUrl = "postgresql://vlives:placeholder@localhost:5432/vlives_ci?schema=public";
const helperPath = fileURLToPath(new URL("./database-user.mjs", import.meta.url));

test("accepts the dedicated local E2E database URL", () => {
  assert.equal(getE2eDatabaseUrl({ E2E_DATABASE_URL: localUrl }), localUrl);
});

test("accepts the dedicated CI database URL", () => {
  assert.equal(getE2eDatabaseUrl({ E2E_DATABASE_URL: ciUrl, CI: "true" }), ciUrl);
});

test("rejects a development database name", () => {
  assert.throws(() =>
    getE2eDatabaseUrl({
      E2E_DATABASE_URL: localUrl.replace("vlives_e2e", "vlives_dev"),
    }),
  );
});

test("rejects a host outside the environment allowlist", () => {
  assert.throws(() =>
    getE2eDatabaseUrl({
      E2E_DATABASE_URL: localUrl.replace("localhost", "db.example.test"),
    }),
  );
});

test("rejects non-PostgreSQL protocols", () => {
  assert.throws(() =>
    getE2eDatabaseUrl({
      E2E_DATABASE_URL: localUrl.replace("postgresql:", "mysql:"),
    }),
  );
});

test("rejects malformed URLs", () => {
  assert.throws(() => getE2eDatabaseUrl({ E2E_DATABASE_URL: "not a database URL" }));
});

test("rejects a host query parameter that overrides the URL hostname", () => {
  assert.throws(() =>
    getE2eDatabaseUrl({
      E2E_DATABASE_URL: `${localUrl}&host=remote.example.test`,
    }),
  );
});

test("rejects a port query parameter that overrides the URL port", () => {
  assert.throws(() =>
    getE2eDatabaseUrl({
      E2E_DATABASE_URL: `${localUrl}&port=5432`,
    }),
  );
});

test("rejects hostaddr and other unapproved connection parameters", () => {
  for (const parameter of ["hostaddr=192.0.2.10", "sslmode=require", "options=-c%20role=admin"]) {
    assert.throws(() =>
      getE2eDatabaseUrl({
        E2E_DATABASE_URL: `${localUrl}&${parameter}`,
      }),
    );
  }
});

test("rejects ports that are not authorized for the selected environment", () => {
  assert.throws(() => getE2eDatabaseUrl({ E2E_DATABASE_URL: localUrl.replace(":5433", ":5432") }));
  assert.throws(() =>
    getE2eDatabaseUrl({
      E2E_DATABASE_URL: ciUrl.replace(":5432", ":5433"),
      CI: "true",
    }),
  );
});

test("requires E2E_DATABASE_URL even when DATABASE_URL is present", () => {
  assert.throws(() =>
    getE2eDatabaseUrl({
      DATABASE_URL: localUrl,
    }),
  );
});

test("direct helper preflight ignores DATABASE_URL when E2E_DATABASE_URL is absent", () => {
  const result = spawnSync(process.execPath, [helperPath, "validate-url"], {
    encoding: "utf8",
    env: {
      ...process.env,
      DATABASE_URL: localUrl,
      E2E_DATABASE_URL: "",
      CI: "",
    },
  });

  assert.notEqual(result.status, 0);
  assert.match(result.stderr, /E2E_DATABASE_URL must be set/);
});

test("direct helper preflight accepts a validated E2E URL without connecting", () => {
  const result = spawnSync(process.execPath, [helperPath, "validate-url"], {
    encoding: "utf8",
    env: {
      ...process.env,
      DATABASE_URL: "postgresql://vlives:placeholder@localhost:5433/vlives_dev?schema=public",
      E2E_DATABASE_URL: localUrl,
      CI: "",
    },
  });

  assert.equal(result.status, 0, result.stderr);
});

test("rejects duplicate, encoded, and conflicting query parameters", () => {
  for (const search of [
    "?schema=public&schema=public",
    "?%73chema=public",
    "?schema=public&host=localhost",
  ]) {
    assert.throws(() =>
      getE2eDatabaseUrl({
        E2E_DATABASE_URL: localUrl.replace("?schema=public", search),
      }),
    );
  }
});
