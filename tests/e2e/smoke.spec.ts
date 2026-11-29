import { expect, test } from "@playwright/test";

test.describe("V-Lives Fase 0 - Smoke E2E", () => {
  test("backend /health responde com status ok", async ({ request }) => {
    const response = await request.get("http://localhost:3001/health");
    expect(response.ok()).toBe(true);

    const body = (await response.json()) as { status: string; service: string };
    expect(body.status).toBe("ok");
    expect(body.service).toBe("v-lives-api");
  });

  test("dashboard web carrega e identifica API conectada", async ({ page }) => {
    const errors: string[] = [];
    page.on("pageerror", (error) => errors.push(error.message));

    await page.goto("http://localhost:3000");
    await expect(page.getByRole("heading", { name: "V-Lives" })).toBeVisible();
    await expect(page.getByText("API: Conectada")).toBeVisible({ timeout: 10_000 });
    expect(errors).toEqual([]);
  });

  test("game overlay inicializa, renderiza Phaser e conecta via WebSocket", async ({ page }) => {
    const errors: string[] = [];
    page.on("pageerror", (error) => errors.push(error.message));

    await page.goto("http://localhost:5173");

    await expect(
      page.getByRole("heading", { name: /Game Overlay/ }),
    ).toBeVisible();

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

    await expect(page.getByTestId("session-status")).toHaveText(
      "received: phase-0-demo",
      { timeout: 10_000 },
    );

    expect(errors).toEqual([]);
  });
});

  test("dois overlays conectam simultaneamente à mesma sessão", async ({ page }) => {
    const secondPage = await page.context().newPage();
    const errors: string[] = [];

    page.on("pageerror", (error) => errors.push(`Overlay 1: ${error.message}`));
    secondPage.on("pageerror", (error) => errors.push(`Overlay 2: ${error.message}`));

    try {
      await Promise.all([
        page.goto("http://localhost:5173"),
        secondPage.goto("http://localhost:5173"),
      ]);

      for (const overlayPage of [page, secondPage]) {
        await expect(
          overlayPage.getByTestId("socket-status"),
        ).toHaveText("connected", { timeout: 15_000 });

        await expect(
          overlayPage.getByTestId("socket-ping-status"),
        ).toHaveText("ok", { timeout: 10_000 });

        await expect(
          overlayPage.getByTestId("session-status"),
        ).toHaveText("received: phase-0-demo", { timeout: 10_000 });
      }

      expect(errors).toEqual([]);
    } finally {
      await secondPage.close();
    }
  });
