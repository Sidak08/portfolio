import { test, expect } from "@playwright/test";

test("featured previews work locally and manual selection stops rotation", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.goto("/#projects");
  const bill = page.locator(".bill");
  const active = bill.locator(".slide:not([inert])");
  await expect(bill.getByLabel("Pause featured projects")).toBeVisible();
  const heart = bill.getByRole("button", { name: "Show Heart of India" });
  await heart.focus();
  await expect(bill.getByLabel("Play featured projects")).toBeVisible();
  await page.keyboard.press("Enter");
  await expect(heart).toHaveAttribute("aria-pressed", "true");
  await expect(bill.getByRole("article")).toHaveCount(1);
  const frame = active.frameLocator("iframe");
  await frame.locator(".hero-actions").getByText("Order Online").click();
  await frame.getByPlaceholder(/Butter Chicken/).fill("Garlic Naan");
  await frame.locator(".menu-card").getByText("Add", { exact: true }).click();
  await expect(frame.locator("#site-cart-trigger .cart-count")).toHaveText("1");
  await bill.getByLabel("Show Reservations").click();
  await frame.getByLabel("Edit layout").click();
  await expect(frame.getByText("Round Table", { exact: true })).toBeVisible();
  await heart.click();
  await expect(frame.locator("#site-cart-trigger .cart-count")).toHaveText("1");
  await bill.getByLabel("Show iOS Status Bar").click();
  const tint = active.getByLabel("Use Violet");
  await tint.hover();
  await expect(tint).toHaveCSS("background-image", /radial-gradient/);
  await tint.click();
  await expect(active.locator(".statusPreview code")).toHaveText("#6844BA");
  await expect(active.locator(".statusPreview div")).toHaveCSS(
    "background-color",
    "rgb(104, 68, 186)",
  );
  await expect(active.locator(".phoneNotch")).toBeVisible();
  await active.getByLabel("Custom status bar color").fill("#ffffff");
  await expect(active.locator(".phoneStatus")).toHaveCSS(
    "color",
    "rgb(0, 0, 0)",
  );
  await expect(active.locator(".statusPreview code")).toHaveText("#FFFFFF");
  await active.getByLabel("Use Midnight").click();
  await expect(active.locator(".phoneStatus")).toHaveCSS(
    "color",
    "rgb(255, 255, 255)",
  );
  await bill.getByLabel("Show EMNIST").click();
  const prediction = active.locator(".prediction b");
  await expect(prediction).toHaveText("7", { timeout: 15000 });
  const canvas = active.locator(".inkpad canvas");
  const hasInk = () =>
    canvas.evaluate((el: HTMLCanvasElement) =>
      el
        .getContext("2d")!
        .getImageData(0, 0, el.width, el.height)
        .data.some((x) => x !== 0),
    );
  await active.getByText("Clear").click();
  expect(await hasInk()).toBe(false);
  await canvas.hover({ position: { x: 25, y: 32 } });
  await page.mouse.down();
  await canvas.hover({ position: { x: 150, y: 135 } });
  await page.mouse.up();
  expect(await hasInk()).toBe(true);
  await expect(prediction).toBeVisible();
  await active.getByText("All characters", { exact: true }).click();
  await active.getByLabel("Load sample A", { exact: true }).click();
  await expect(prediction).toHaveText("A");
  await active.getByLabel("Expand preview").click();
  await expect(active.locator(".projectBrowser:modal")).toBeVisible();
  await expect(prediction).toHaveText("A");
  await page.keyboard.press("Escape");
  await expect(active.locator(".projectBrowser:modal")).toHaveCount(0);
  await expect(prediction).toHaveText("A");
  await active.getByLabel("Reset preview").click();
  await expect(prediction).toHaveText("7");
  expect(await hasInk()).toBe(true);
  await page.mouse.move(0, 0);
  await expect(bill.getByLabel("Play featured projects")).toBeVisible();
  await expect(bill.locator(".progress")).toHaveCount(0);
});
test("mobile featured demos stay closed until launched and return to the same card", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/projects");
  const bill = page.locator(".bill");
  const select = bill.getByRole("combobox");
  const active = bill.locator(".slide:not([inert])");
  for (const width of [390, 320]) {
    await page.setViewportSize({ width, height: 844 });
    const count = await select.locator("option").count();
    for (let i = 0; i < count; i++) {
      await select.selectOption(String(i));
      await expect(active).toHaveCount(1);
      await expect(
        bill.locator(".showcaseDemo,.browserSpace,iframe"),
      ).toHaveCount(0);
      const launch = active.getByRole("link", { name: /Try live/ });
      const modal = page.locator(".demoWindow");
      await expect(modal).toHaveCount(0);
      await launch.click();
      await expect(modal).toBeVisible();
      await expect(
        modal.locator("iframe, .statusPreview, .demoApp").first(),
      ).toBeVisible();
      await modal.getByLabel("Close demo").click();
      await expect(modal).toHaveCount(0);
      await expect(launch).toBeFocused();
      await expect(select).toHaveValue(String(i));
    }
  }
});
