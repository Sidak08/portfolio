import { expect, test } from "@playwright/test";

test("scenery spans section boundaries without intercepting navigation", async ({
  page,
}) => {
  await page.goto("/#home");
  await page.evaluate(() => document.fonts.ready);
  for (const width of [390, 768, 1440, 1920]) {
    await page.setViewportSize({ width, height: 900 });
    const result = await page.evaluate(() => {
      const crossing = ["skills", "experience", "resume", "contact"].map(
        (id) => {
          const el = document.getElementById(id)!;
          const art = getComputedStyle(
            el,
            id === "experience" ? "::after" : "::before",
          );
          const top = parseFloat(art.top);
          return {
            id,
            overlaps: top < 0 && top + parseFloat(art.height) > 0,
            decorative: art.pointerEvents === "none",
            reduced: art.animationName === "none",
          };
        },
      );
      const scene = document.querySelector(".scene")!;
      const projects = document.getElementById("projects")!;
      return {
        divider: getComputedStyle(projects).borderTopStyle,
        backdropTop: getComputedStyle(projects, "::before").top,
        skyline: getComputedStyle(projects, "::after").content,
        crossing,
        reflection: getComputedStyle(
          scene.querySelector("i:nth-child(3)")!,
          "::after",
        ).backgroundImage,
        width: document.documentElement.scrollWidth,
      };
    });
    expect(result.width).toBe(width);
    expect(result.divider).toBe("solid");
    expect(result.backdropTop).toBe("0px");
    expect(result.skyline).toBe("none");
    expect(result.reflection).toContain("foreground.png");
    for (const layer of result.crossing)
      expect(layer).toMatchObject({
        overlaps: true,
        decorative: true,
        reduced: true,
      });
  }
  await page.locator("#home .scroll").click();
  await expect(page.locator("#about h2")).toBeInViewport();
  await page.locator("#contact .links a[href='#home']").click();
  await expect(page.locator("#home h1")).toBeInViewport();
});

test("street depth follows pointer and scroll without moving the interface", async ({
  page,
}) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.goto("/#home");
  await page.evaluate(() => document.fonts.ready);
  const text = page.locator("#home h1");
  const initial = await text.boundingBox();
  const layers = page.locator(".scene i");
  const depth = () =>
    layers.evaluateAll((els) =>
      els.map((el) => {
        const m = new DOMMatrix(getComputedStyle(el).transform);
        return { x: m.m41, y: m.m42 };
      }),
    );
  await page.mouse.move(1439, 899);
  await expect
    .poll(async () => {
      const [far, , near] = await depth();
      return far.x - near.x;
    })
    .toBeGreaterThan(30);
  expect(await text.boundingBox()).toEqual(initial);
  await page.evaluate(() => window.scrollTo({ top: 300, behavior: "instant" }));
  await expect
    .poll(async () => {
      const [far, , near] = await depth();
      return far.y - near.y;
    })
    .toBeGreaterThan(155);
  await page.emulateMedia({ reducedMotion: "reduce" });
  await expect(layers.last()).toHaveCSS("transform", "none");
});

test.describe("touch scrolling", () => {
  test.use({
    hasTouch: true,
    viewport: { width: 390, height: 844 },
    reducedMotion: "no-preference",
  });
  test("keeps all three street layers aligned with scroll and honors pause", async ({
    page,
  }) => {
    await page.goto("/#home");
    await page.evaluate(() =>
      window.scrollTo({ top: 300, behavior: "instant" }),
    );
    const layers = page.locator(".scene i");
    await expect
      .poll(() =>
        layers.evaluateAll((nodes) =>
          nodes.map((node) =>
            Math.round(new DOMMatrix(getComputedStyle(node).transform).m42),
          ),
        ),
      )
      .toEqual([186, 102, 12]);
    await expect(page.locator(".project .sign").first()).toHaveCSS(
      "filter",
      "none",
    );
    await page.emulateMedia({ reducedMotion: "reduce" });
    await expect(layers.first()).toHaveCSS("transform", "none");
  });
});
