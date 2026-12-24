import { expect, test } from "../fixtures";

test.describe("RadioGroup", () => {
  test("selects an option from its label", async ({ example }) => {
    const stage = await example("radio/basic");
    const group = stage.getByRole("radiogroup", { name: "Deploy strategy" });
    await expect(group).toHaveAccessibleDescription("Applies to the next rollout.");
    await expect(group.getByRole("radio", { name: "Rolling" })).toBeChecked();

    await stage.getByText("Canary").click();
    await expect(group.getByRole("radio", { name: "Canary" })).toBeChecked();
    await expect(group.getByRole("radio", { name: "Rolling" })).not.toBeChecked();
    await expect(stage.getByRole("status")).toHaveText("Strategy: canary");
  });

  test("is one tab stop, and arrow keys move the selection", async ({ page, example, browserName }) => {
    const stage = await example("radio/basic");
    const status = stage.getByRole("status");

    await page.keyboard.press("Tab");
    const rolling = stage.getByRole("radio", { name: "Rolling" });
    await expect(rolling).toBeFocused();
    await expect(rolling).toHaveCSS("outline-style", "solid");

    await page.keyboard.press("ArrowDown");
    await expect(status).toHaveText("Strategy: blue-green");
    await page.keyboard.press("ArrowDown");
    await expect(status).toHaveText("Strategy: canary");
    // Safari's native radios stop at the ends rather than wrapping.
    if (browserName !== "webkit") {
      await page.keyboard.press("ArrowDown");
      await expect(status).toHaveText("Strategy: rolling");
      await page.keyboard.press("ArrowUp");
      await expect(status).toHaveText("Strategy: canary");
    }
    await expect(stage.getByRole("radio", { name: "Canary" })).toBeFocused();

    await page.keyboard.press("Tab");
    await expect(stage.getByRole("radio", { checked: true })).not.toBeFocused();
  });

  test("skips a disabled option and announces descriptions", async ({ page, example }) => {
    const stage = await example("radio/descriptions");
    await expect(stage.getByRole("radio", { name: /Owner.*Only an existing owner/ })).toBeDisabled();

    await stage.getByRole("radio", { name: "Operator" }).focus();
    await page.keyboard.press("ArrowDown");
    await expect(stage.getByRole("status")).toHaveText("Role: viewer");
  });

  test("works in a row", async ({ page, example }) => {
    const stage = await example("radio/horizontal");
    await stage.getByRole("radio", { name: "JSON" }).focus();
    await page.keyboard.press("ArrowRight");
    await expect(stage.getByRole("status")).toHaveText("Format: csv");
  });

  test("starts empty and shows the field's error until a choice is made", async ({ example }) => {
    const stage = await example("radio/form");
    const group = stage.getByRole("radiogroup", { name: "Region" });
    await expect(group.getByRole("radio", { checked: true })).toHaveCount(0);

    await stage.getByRole("button", { name: "Create cluster" }).click();
    await expect(stage.getByRole("alert")).toContainText("Choose a region.");
    await expect(group).toHaveAttribute("aria-invalid", "true");
    await expect(group).toHaveAccessibleDescription(/Choose a region/);

    await group.getByRole("radio", { name: "Sydney" }).check();
    await expect(stage.getByRole("alert")).toHaveCount(0);
    await expect(stage.getByRole("status")).toHaveText("Created in ap-southeast-2");
  });

  test("a card is selected by clicking anywhere on it", async ({ example }) => {
    const stage = await example("radio/cards");
    const group = stage.getByRole("radiogroup", { name: "Platform" });
    await expect(group.getByRole("radio", { checked: true })).toHaveCount(0);

    await stage.getByText("A container beside your other workloads.").click();
    await expect(group.getByRole("radio", { name: /Docker/ })).toBeChecked();
    await expect(stage.getByRole("status")).toHaveText("Platform: docker");
  });

  test("cards follow the arrow keys, skip a disabled one and show focus on the card", async ({ page, example, browserName }) => {
    const stage = await example("radio/card-list");
    await page.keyboard.press("Tab");
    const tailscale = stage.getByRole("radio", { name: /Over Tailscale/ });
    await expect(tailscale).toBeFocused();
    await expect(stage.locator(".yi-radio-card").first()).toHaveCSS("outline-style", "solid");

    await page.keyboard.press("ArrowDown");
    await expect(stage.getByRole("status")).toHaveText("Method: token");
    await page.keyboard.press("ArrowDown");
    // Past the last enabled card: Safari stays there, the others wrap.
    await expect(stage.getByRole("status")).toHaveText(browserName === "webkit" ? "Method: token" : "Method: tailscale");
    await expect(stage.getByRole("radio", { name: /Over SSH/ })).toBeDisabled();
  });

  test("cards in a row share it equally", async ({ example }) => {
    const stage = await example("radio/cards");
    const boxes = await stage
      .locator(".yi-radio-card")
      .evaluateAll((cards) => cards.map((card) => card.getBoundingClientRect()).map(({ top, width }) => ({ top, width })));
    expect(boxes).toHaveLength(3);
    const widths = boxes.map((box) => box.width);
    expect(Math.max(...widths) - Math.min(...widths)).toBeLessThan(1);
    expect(new Set(boxes.map((box) => Math.round(box.top))).size).toBe(1);
  });
});
