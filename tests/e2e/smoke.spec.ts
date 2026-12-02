import { execFile } from "node:child_process";
import { randomUUID } from "node:crypto";
import { resolve } from "node:path";
import { promisify } from "node:util";
import { expect, test } from "@playwright/test";

const WEB_URL = "http://localhost:3000";
const OVERLAY_URL = "http://localhost:5173";
const API_URL = "http://localhost:3002";
const executeFile = promisify(execFile);
const databaseUserScript = resolve(process.cwd(), "tests/e2e/database-user.mjs");

async function runDatabaseUserScript(
  action: "assert-email-absent" | "cleanup",
  email: string,
  userId?: string,
): Promise<void> {
  const arguments_ = [databaseUserScript, action, email];

  if (userId) {
    arguments_.push(userId);
  }

  await executeFile(process.execPath, arguments_);
}

function getRegisteredUserId(payload: unknown): string | undefined {
  if (
    typeof payload !== "object" ||
    payload === null ||
    !("user" in payload) ||
    typeof payload.user !== "object" ||
    payload.user === null ||
    !("id" in payload.user) ||
    typeof payload.user.id !== "string"
  ) {
    return undefined;
  }

  return payload.user.id;
}

test.describe("V-Lives - Smoke E2E", () => {
  test("backend /health responde com status ok", async ({ request }) => {
    const response = await request.get(`${API_URL}/health`);
    expect(response.ok()).toBe(true);

    const body = (await response.json()) as {
      status: string;
      service: string;
      databaseConfigured: boolean;
    };

    expect(body.status).toBe("ok");
    expect(body.service).toBe("v-lives-api");
    expect(body.databaseConfigured).toBe(true);
  });

  test("usuário não autenticado é redirecionado para login", async ({ page }) => {
    await page.goto(WEB_URL);

    await expect(page).toHaveURL(`${WEB_URL}/login`);
    await expect(page.getByRole("heading", { name: "Acesse sua conta" })).toBeVisible();
  });

  test("usuário consegue se cadastrar e acessar o dashboard", async ({ page }) => {
    const errors: string[] = [];
    page.on("pageerror", (error) => errors.push(error.message));

    const email = `e2e-${randomUUID()}@example.test`;
    const password = "VLives-E2E-Test-2026!";
    let registrationAttempted = false;
    let createdUserId: string | undefined;

    try {
      await runDatabaseUserScript("assert-email-absent", email);

      await page.goto(`${WEB_URL}/register`);

      await expect(page.getByRole("heading", { name: "Criar sua conta" })).toBeVisible();

      const registrationResponsePromise = page.waitForResponse(
        (response) =>
          response.url() === `${API_URL}/auth/register` && response.request().method() === "POST",
      );

      await page.locator("#name").fill("Usuário E2E");
      await page.locator("#email").fill(email);
      await page.locator("#password").fill(password);
      registrationAttempted = true;
      await page.getByRole("button", { name: "Criar conta" }).click();

      const registrationResponse = await registrationResponsePromise;
      createdUserId = getRegisteredUserId(await registrationResponse.json());

      if (!createdUserId) {
        throw new Error("Registration response did not contain the created user ID.");
      }

      expect(registrationResponse.ok()).toBe(true);

      await expect(page).toHaveURL(`${WEB_URL}/`, {
        timeout: 15_000,
      });

      await expect(page.getByRole("heading", { name: "Escolha seu jogo" })).toBeVisible();

      await expect(page.getByText("Dança das Cadeiras")).toBeVisible();
      await expect(page.getByText("Em desenvolvimento")).toBeVisible();

      expect(errors).toEqual([]);
    } finally {
      if (registrationAttempted) {
        await runDatabaseUserScript("cleanup", email, createdUserId);
      }
    }
  });

  test("game overlay inicializa Phaser e conecta via WebSocket", async ({ page }) => {
    const errors: string[] = [];
    page.on("pageerror", (error) => errors.push(error.message));

    await page.goto(OVERLAY_URL);

    await expect(page.getByRole("heading", { name: /Game Overlay/ })).toBeVisible();

    const canvas = page.locator('[data-testid="phaser-stage"] canvas');
    await expect(canvas).toBeVisible({ timeout: 10_000 });

    const box = await canvas.boundingBox();
    expect(box).not.toBeNull();
    expect(box?.width ?? 0).toBeGreaterThan(100);
    expect(box?.height ?? 0).toBeGreaterThan(100);

    await expect(page.getByTestId("socket-status")).toHaveText("connected", {
      timeout: 15_000,
    });

    await expect(page.getByTestId("socket-ping-status")).toHaveText("ok", {
      timeout: 10_000,
    });

    await expect(page.getByTestId("session-status")).toHaveText("received: phase-0-demo", {
      timeout: 10_000,
    });

    expect(errors).toEqual([]);
  });

  test("dois overlays conectam simultaneamente à mesma sessão", async ({ page }) => {
    const secondPage = await page.context().newPage();
    const errors: string[] = [];

    page.on("pageerror", (error) => errors.push(`Overlay 1: ${error.message}`));
    secondPage.on("pageerror", (error) => errors.push(`Overlay 2: ${error.message}`));

    try {
      await Promise.all([page.goto(OVERLAY_URL), secondPage.goto(OVERLAY_URL)]);

      for (const overlayPage of [page, secondPage]) {
        await expect(overlayPage.getByTestId("socket-status")).toHaveText("connected", {
          timeout: 15_000,
        });

        await expect(overlayPage.getByTestId("socket-ping-status")).toHaveText("ok", {
          timeout: 10_000,
        });

        await expect(overlayPage.getByTestId("session-status")).toHaveText(
          "received: phase-0-demo",
          { timeout: 10_000 },
        );
      }

      expect(errors).toEqual([]);
    } finally {
      await secondPage.close();
    }
  });
});
