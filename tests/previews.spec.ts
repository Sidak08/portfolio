import { test, expect } from "@playwright/test";

for (const width of [390, 1440]) {
  test(
    "embedded restaurant storefront, local checkout and kitchen " + width,
    async ({ page, baseURL }) => {
      const errors: string[] = [];
      page.on("pageerror", (err) => errors.push(err.message));
      page.on("request", (req) => {
        if (
          req.url().includes("/api/") ||
          req.method() === "POST" ||
          !req.url().startsWith(baseURL + "/")
        )
          errors.push(req.url());
      });
      await page.setViewportSize({ width, height: 844 });
      await page.goto("/#projects");
      await page.getByLabel("Next featured project").click();
      const slide = page.locator(".bill .slide:not([inert])");
      if (width === 390)
        await slide.getByRole("link", { name: /Try live/ }).click();
      const active = width === 390 ? page.locator(".demoWindow") : slide;
      const frame = active.frameLocator("iframe");
      const bag = frame.locator("#site-cart-trigger .cart-count");
      const home = frame.locator(".hero-actions");
      await expect(home).toBeVisible();
      await expect
        .poll(() =>
          frame
            .locator(".hero-seal img")
            .evaluate((image: HTMLImageElement) => image.naturalWidth),
        )
        .toBeGreaterThan(0);
      if (width === 390) {
        await frame.getByLabel("Open navigation").click();
        await frame.getByRole("dialog").getByText("About Us").click();
      } else {
        await frame.locator(".desktop-nav").getByText("About Us").click();
      }
      await expect(frame.locator("main h1")).toContainText("Brampton");
      for (const route of ["/privacy", "/ordering-policy", "/"]) {
        await frame.locator('footer a[href="' + route + '"]').click();
        await expect(frame.locator("main h1")).toHaveCount(1);
      }
      await home.getByText("View Menu").click();
      await frame.getByPlaceholder(/Butter Chicken/).fill("Veg Curry Combo");
      await frame
        .locator(".menu-card")
        .last()
        .getByText("Choose", { exact: true })
        .click();
      await frame.getByText("Daal Tadka", { exact: true }).first().click();
      await frame.getByRole("button", { name: /Add to Cart/ }).click();
      await expect(bag).toHaveText("1");
      if (width === 1440) {
        await active.getByLabel("Expand preview").click();
        await expect(page.locator(".projectBrowser:modal")).toBeVisible();
        await page.goBack();
        await expect(page.locator(".projectBrowser:modal")).toHaveCount(0);
      }
      await expect(bag).toHaveText("1");
      await frame.locator("#site-cart-trigger").click();
      await frame.getByText(/View cart & checkout/).click();
      await expect(frame.locator(".cart-drawer")).toHaveCount(0);
      await frame.locator('a[href="/checkout"]').click();
      await expect(frame.locator(".checkout-summary")).toContainText(
        "CA$18.07",
      );
      await frame.getByRole("button", { name: "Place demo order" }).click();
      await expect(frame.getByText("Your order was received")).toBeVisible();
      await frame.getByRole("button", { name: "Kitchen", exact: true }).click();
      await expect(frame.locator("body")).toContainText("Daal Tadka");
      await frame.locator("select").first().selectOption("preparing");
      await expect(frame.locator("select").first()).toHaveValue("preparing");
      await frame.getByText("Track", { exact: true }).click();
      await expect(
        frame.getByText("Your order is being prepared"),
      ).toBeVisible();
      await active
        .getByLabel(width === 390 ? "Reset demo" : "Reset preview")
        .click();
      await expect(home).toBeVisible();
      await expect(bag).toHaveText("0");
      expect(errors).toEqual([]);
    },
  );
  test(
    "RSVP opens with a populated editable room and takes a demo booking " +
      width,
    async ({ page, baseURL }) => {
      const errors: string[] = [];
      page.on("pageerror", (err) => errors.push(err.message));
      await page.setViewportSize({ width, height: 844 });
      await page.goto("/#projects");
      const slide = page.locator(".bill .slide:not([inert])");
      if (width === 390)
        await slide.getByRole("link", { name: /Try live/ }).click();
      const active = width === 390 ? page.locator(".demoWindow") : slide;
      const frame = active.frameLocator("iframe");
      const canvas = frame.locator("canvas");
      await expect(canvas).toBeVisible();
      await expect(
        frame.getByLabel("Select table").locator("option"),
      ).toHaveCount(13);
      // Use the rendered transform so these hit tests follow zoom and the
      // extra tool column that appears while editing.
      async function clickFloor(x: number, y: number) {
        const position = await canvas.evaluate(
          (el: HTMLCanvasElement, point) => {
            const matrix = el.getContext("2d")!.getTransform();
            const { x, y } = matrix.transformPoint(point);
            return { x, y };
          },
          { x, y },
        );
        await canvas.click({ position });
      }
      const booking = frame.locator(".homeReserveDiv.animate");
      await clickFloor(225, 160); // chair
      await expect(booking).toHaveCount(0);
      await clickFloor(75, 160); // booth seat
      await expect(booking).toHaveCount(0);
      await clickFloor(225, 201);
      await expect(booking.locator("h1").first()).toContainText("Square Table");
      await frame.getByRole("button", { name: "Book", exact: true }).click();
      await frame
        .getByRole("textbox", { name: "Name", exact: true })
        .fill("Alex");
      await frame.getByLabel("Party size").fill("2");
      await frame.getByText("Confirm demo booking").click();
      await expect(frame.locator(".homeReserveDiv .timeSlotDiv")).toHaveCount(
        1,
      );
      await frame.getByLabel("Close table").click();
      await frame.getByLabel("Edit layout").click();
      await expect(
        frame.getByText("Round Table", { exact: true }),
      ).toBeVisible();
      await clickFloor(225, 160);
      await expect(frame.locator(".infoBoxDiv.animate h1").first()).toHaveText(
        "Chair",
      );
      await frame.getByLabel("Reservations", { exact: true }).click();
      await expect(booking).toHaveCount(0);
      await frame.getByLabel("Edit layout").click();
      const picker = frame.getByLabel("Select table");
      await picker.selectOption({ label: "Table 2" });
      const xy = frame.locator(".infoBoxDiv #infoBoxInfo");
      await expect(xy).toContainText("X: 198");
      await frame.getByText("Move with arrow keys").press("ArrowRight");
      await expect(xy).toContainText("X: 203");
      await picker.selectOption("");
      if (width === 1440) {
        await active.getByLabel("Expand preview").click();
        await expect(
          frame.getByText("Edit Layout", { exact: true }),
        ).toBeAttached();
        await page.keyboard.press("Escape");
        await expect(page.locator(".projectBrowser:modal")).toHaveCount(0);
      }
      await frame.getByLabel("Reservations", { exact: true }).click();
      await expect(
        frame.locator(".upComingReserveDiv .timeSlotDiv"),
      ).toBeVisible();
      expect(errors).toEqual([]);
    },
  );
}
