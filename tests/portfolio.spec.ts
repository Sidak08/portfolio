import { test, expect } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
import { projects } from "../content/data";
import { resume } from "../content/profile";
test("tour", async ({ page: p, browserName }) => {
  await p.goto("/");
  await expect(p.locator("body")).toHaveClass("paused");
  await p.keyboard.press("Control+k");
  await expect(p.getByRole("dialog", { name: "Commands" })).toBeVisible();
  await p.keyboard.press("ArrowDown");
  await p.keyboard.press("Escape");
  await p.locator(".primary").click();
  await p.locator('#projects .row a[href="/projects/heart-of-india"]').click();
  await expect(p.locator("h1")).toContainText("Heart of India");
  await p.goBack();
  await p.locator(".primary").click();
  await p.getByRole("button", { name: "Mobile", exact: true }).click();
  await expect(p.locator("#projects .row")).toHaveCount(1);
  await p.getByRole("button", { name: "All", exact: true }).click();
  await p.locator("#search").fill("CUDA");
  await p.locator("#projects .row").click();
  await expect(p).toHaveURL(/emnist/);
  await p.goto("/#resume");
  await expect(p.locator("#resume .openResume")).toHaveAttribute(
    "href",
    resume,
  );
  await p.locator('#resume a[href="/resume"]').click();
  await expect(p.locator(".print")).toBeVisible();
  if (browserName === "chromium") {
    await p.context().grantPermissions(["clipboard-read", "clipboard-write"]);
    await p.goto("/#contact");
    await p.getByRole("button", { name: "Copy email" }).click();
    expect(await p.evaluate(() => navigator.clipboard.readText())).toBe(
      "SidakSingh318@gmail.com",
    );
  }
});
test("screens", async ({ page: p, browserName }) => {
  await p.goto("/");
  for (const [width, height] of [
    [1440, 900],
    [768, 1024],
    [390, 844],
    [320, 650],
    [375, 800],
    [430, 932],
    [1280, 720],
    [1536, 960],
    [1728, 1117],
    [1920, 1080],
    [2560, 1440],
    [2560, 1080],
  ]) {
    await p.setViewportSize({ width, height });
    await p.evaluate(() => document.fonts.ready);
    if ([1440, 768, 390, 320].includes(width))
      await p.screenshot({ path: "qa/" + browserName + width + ".png" });
    expect(
      await p.evaluate(() => document.documentElement.scrollWidth),
      String(width),
    ).toBe(width);
  }
  await p.setViewportSize({ width: 320, height: 700 });
  await p.getByLabel("Menu").click();
  await p.locator("nav").getByText("About").click();
  await expect(p).toHaveURL(/#about/);
});
test("routes", async ({ request }) => {
  for (const p of projects)
    expect((await request.get("/projects/" + p.slug)).ok()).toBeTruthy();
  expect((await request.get("/projects/unknown")).status()).toBe(404);
});
test("fallback", async ({ page: p }) => {
  await p.route("**/art/**", (r) => r.abort());
  await p.goto("/");
  await expect(p.getByRole("link", { name: "View Résumé" })).toHaveAttribute(
    "href",
    resume,
  );
  await expect(p.locator("h1")).toHaveText("Sidak Singh");
});
test("audit", async ({ page: p, browserName }) => {
  test.skip(browserName !== "chromium");
  await p.goto("/");
  const violations = (await new AxeBuilder({ page: p }).analyze()).violations;
  expect(violations.map((v) => [v.id, v.nodes[0].target])).toEqual([]);
});
import { searchProjects } from "../content/search";
test("large archive with sparse entries", () => {
  const items = Array.from({ length: 60 }, (_, i) => ({
    slug: "item-" + i,
    title: "Item " + i,
    summary: "A summary",
    technologies: ["Rust"],
    categories: ["Hardware"],
  }));
  expect(searchProjects(items, "rust", "Hardware").results).toHaveLength(60);
  expect(searchProjects(items, "item 59", "All").results).toHaveLength(1);
  expect(searchProjects(items, "", "All").filters).toEqual(["All", "Hardware"]);
});
test("motion preference and discovery", async ({ page: p }) => {
  await p.goto("/");
  // Wait for the motion preference and keyboard handlers to hydrate.
  await expect(p.locator("body")).toHaveClass("paused");
  await p.keyboard.press("Control+k");
  await p.getByRole("button", { name: "Toggle animations" }).click();
  await p
    .locator("#home")
    .evaluate((el) => el.scrollIntoView({ behavior: "instant" }));
  await expect(p.locator(".scene i").first()).toHaveCSS("transform", /matrix/);
  await p.keyboard.press("Control+k");
  await p.getByRole("button", { name: "Toggle animations" }).click();
  await expect(p.locator(".scene i").first()).toHaveCSS("transform", "none");
  await p.locator(".clock").click();
  await expect(p.locator(".clock")).toContainText("Badminton");
  await p.getByLabel("Next featured project").click();
  await expect(p.locator(".bill .slide:not([inert]) h3 a")).toContainText(
    projects[1].title,
  );
});
test("keyboard menu, search recovery and silent weather", async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 812 });
  await page.goto("/");
  await expect(page.locator("audio")).toHaveCount(0);
  await expect(page.getByText("Toggle sound")).toHaveCount(0);
  const menu = page.getByRole("button", { name: "Menu" });
  await menu.focus();
  await menu.press("Enter");
  await expect(page.locator("nav a").first()).toBeFocused();
  await page.keyboard.press("Escape");
  await expect(menu).toBeFocused();
  await page.locator("#search").fill("nevermatchthistext");
  await page.getByText("Clear search and filters").click();
  await expect(page.locator("#projects .row")).toHaveCount(projects.length);
});
test("street controls", async ({ page }) => {
  await page.goto("/");
  const weather = page.locator(".weather");
  await weather.click();
  await expect(weather).toContainText("Downpour");
  await weather.press("Enter");
  await expect(weather).toContainText("Clear");
  await expect(
    page.locator(
      "#home .spot, #home .signal, #home .antenna, header .cmd, header button[aria-label*='animations']",
    ),
  ).toHaveCount(0);
  await page.locator('nav a[href="/#resume"]').click();
  await expect(page).toHaveURL(/#resume$/);
});
test("centered sections and stationary controls", async ({ page }) => {
  await page.goto("/");
  await page.evaluate(() => document.fonts.ready);
  for (const width of [390, 768, 1440, 1920]) {
    await page.setViewportSize({ width, height: 900 });
    for (const selector of [
      "#experience > h2",
      "#projects > h2",
      ".bill",
      "#experience .row",
      "#projects .archiveGrid",
    ]) {
      const box = await page.locator(selector).first().boundingBox();
      expect(Math.abs(box!.x + box!.width / 2 - width / 2)).toBeLessThan(1);
    }
    const next = page.getByLabel("Next featured project");
    await next.scrollIntoViewIfNeeded();
    const start = await next.boundingBox();
    for (let i = 0; i < 4; i++) {
      await next.click();
      expect(await next.boundingBox()).toEqual(start);
    }
    const input = page.locator("#search");
    await input.scrollIntoViewIfNeeded();
    const top = (await input.boundingBox())!.y;
    await input.fill("React");
    expect(Math.abs((await input.boundingBox())!.y - top)).toBeLessThan(1);
    await input.clear();
  }
});

test("featured rotation, manual controls and independent parallax layers", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.goto("/#projects");
  const bill = page.locator(".bill");
  await expect(bill).toBeInViewport();
  await expect(bill).toHaveAttribute("data-project", projects[1].slug, {
    timeout: 12000,
  });
  await bill.locator(".slide:not([inert])").hover();
  await expect(bill.locator(".progress")).toHaveCount(0);
  await page.mouse.move(1, 1);
  await expect(bill.locator(".progress")).toHaveCount(1);
  await page.getByLabel("Pause featured projects").click();
  await page.getByLabel("Previous featured project").click();
  const selected = bill.locator(".slide:not([inert])");
  await expect(selected.locator("h3")).toHaveText(projects[0].title);
  for (const [label, href] of [
    ["GitHub", projects[0].github],
    ["Video", projects[0].demo],
    ["Try live", projects[0].live],
  ] as const) {
    await expect(selected.getByText(label)).toHaveAttribute("href", href!);
  }
  await selected.hover({ position: { x: 80, y: 180 } });
  await expect
    .poll(() =>
      selected
        .locator(".vista img")
        .evaluateAll(
          (els) =>
            new Set(els.map((el) => getComputedStyle(el).transform)).size,
        ),
    )
    .toBe(3);
  await page.getByLabel("Next featured project").click();
  await expect(bill).toHaveAttribute("data-project", projects[1].slug);
  await page.getByLabel("Play featured projects").click();
  await page.emulateMedia({ reducedMotion: "reduce" });
  await expect(page.getByLabel("Pause featured projects")).toHaveCount(0);
  await expect(selected.locator(".vista img").first()).toHaveCSS(
    "transform",
    "none",
  );
});
test("archive spacing, complete icon sets, swipe and resume preview", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/#projects");
  const bill = page.locator(".bill");
  await expect(page.locator(".archiveBar .filters")).toBeHidden();
  await expect(page.locator("#search")).toBeVisible();
  const peek = bill.locator(".slide:not([inert]) + .slide");
  await expect(peek).toBeInViewport();
  await expect(peek).toHaveAttribute("inert", "");
  // Synthetic touch events don't trigger native browser scrolling.
  await bill.locator(".slides").evaluate((track) => {
    track.scrollTo({ left: track.clientWidth * 0.75, behavior: "instant" });
  });
  await expect(bill).toHaveAttribute("data-project", projects[1].slug);
  for (const id of ["experience", "projects"]) {
    const rows = page.locator("#" + id + " .row");
    const gaps = await rows.evaluateAll((els) =>
      els
        .slice(1)
        .map(
          (el, i) =>
            el.getBoundingClientRect().top -
            els[i].getBoundingClientRect().bottom,
        ),
    );
    expect(Math.min(...gaps)).toBeGreaterThanOrEqual(16);
  }
  for (const p of projects) {
    const row = page
      .locator(".row")
      .filter({ has: page.locator('h3 a[href="/projects/' + p.slug + '"]') });
    await expect(row.locator(".stack li :is(img,svg)")).toHaveCount(
      p.technologies.length,
    );
    if (p.scene) await expect(row.locator(".vista img")).toHaveCount(3);
  }
  const paper = page.locator("#resume .paper");
  await paper.scrollIntoViewIfNeeded();
  await expect(paper).toHaveAttribute("href", resume);
  const preview = paper.locator("img");
  await expect
    .poll(() =>
      preview.evaluate(
        (img: HTMLImageElement) => img.complete && img.naturalWidth > 0,
      ),
    )
    .toBe(true);
  await preview.evaluate((img: HTMLImageElement) => img.decode());
  const file = await page.request.get(resume);
  expect(file.headers()["content-type"]).toContain("application/pdf");
  expect((await file.body()).subarray(0, 5).toString()).toEqual("%PDF-");
  await expect(page.locator("footer, .preferences")).toHaveCount(0);
  await expect(page.locator("link[rel=license]")).toHaveAttribute(
    "href",
    "/credits.txt",
  );
  await page.getByLabel("Menu").click();
  await expect(page.locator("nav").getByText("Commands")).toBeHidden();
  await page.keyboard.press("Escape");
  await page.keyboard.press("Control+k");
  await expect(
    page.getByRole("button", { name: "Toggle animations" }),
  ).toBeVisible();
  await expect(
    page.getByRole("button", { name: "Artwork and asset credits" }),
  ).toBeVisible();
});

test("résumé stays upright and readable across layouts", async ({ page }) => {
  await page.goto("/#resume");
  await page.evaluate(() => document.fonts.ready);
  const paper = page.locator("#resume .paper");
  for (const width of [320, 390, 768, 1024, 1200, 1440, 1920]) {
    await page.setViewportSize({ width, height: 900 });
    await paper.evaluate((el) =>
      el.scrollIntoView({ block: "center", behavior: "instant" }),
    );
    const box = (await paper.boundingBox())!;
    expect(box.width).toBeGreaterThanOrEqual(
      Math.min(width * (width < 1200 ? 0.92 : 0.65), 980),
    );
    expect(box.x).toBeGreaterThan(0);
    expect(box.x + box.width).toBeLessThan(width);
    expect(box.height / box.width).toBeCloseTo(11 / 8.5, 2);
    if (width >= 1200)
      await expect(page.locator(".openResume")).toBeInViewport();
  }
});
