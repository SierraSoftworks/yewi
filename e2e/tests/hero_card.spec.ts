import type { Locator } from "@playwright/test";
import { expect, test } from "../fixtures";

const box = async (locator: Locator) => (await locator.boundingBox())!;

test.describe("HeroCard", () => {
  test("puts the aside on the side it is given", async ({ example }) => {
    let stage = await example("hero-card/basic");
    let aside = await box(stage.getByRole("heading", { name: "Every host, one rollout" }));
    let body = await box(stage.getByRole("heading", { name: "Welcome" }));
    expect(aside.x + aside.width).toBeLessThan(body.x);

    stage = await example("hero-card/side");
    aside = await box(stage.getByRole("heading", { name: "What happens next" }));
    body = await box(stage.getByRole("heading", { name: "Add your first host" }));
    expect(body.x + body.width).toBeLessThan(aside.x);
  });

  test("stacks with the aside first when there is no room", async ({ page, example }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    for (const [id, first, second] of [
      ["hero-card/basic", "Every host, one rollout", "Welcome"],
      ["hero-card/side", "What happens next", "Add your first host"],
    ]) {
      const stage = await example(id);
      const aside = await box(stage.getByRole("heading", { name: first }));
      const body = await box(stage.getByRole("heading", { name: second }));
      expect(aside.y + aside.height).toBeLessThan(body.y);
      expect(Math.abs(aside.x - body.x)).toBeLessThan(1);
    }
  });

  test("keeps its body usable by mouse and keyboard", async ({ page, example }) => {
    const stage = await example("hero-card/basic");
    await stage.getByRole("radio", { name: "Create an account" }).click();
    await expect(stage.getByRole("button", { name: "Create my account" })).toBeVisible();

    await page.keyboard.press("ArrowLeft");
    await expect(stage.getByRole("button", { name: "Use a passkey" })).toBeVisible();
    await page.keyboard.press("Tab");
    await expect(stage.getByRole("button", { name: "Use a passkey" })).toBeFocused();
  });
});
