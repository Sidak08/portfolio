import { test, expect } from "@playwright/test";
import { archiveShapes } from "../app/archive-layout";

// Any total, including filtered results, should produce complete grid rows.
test("tile combinations fill every band for zero through 100 projects", () => {
  const spans = {
    portrait: 5,
    landscape: 7,
    panorama: 7,
    compact: 5,
    half: 6,
    full: 12,
  };
  for (let count = 0; count <= 100; count++) {
    const shapes = archiveShapes(count);
    expect(shapes).toHaveLength(count);
    let remaining = 12,
      next = 12;
    for (const shape of shapes) {
      remaining -= spans[shape];
      if (shape === "portrait") next -= 5;
      if (remaining < 0) throw Error("Overfilled grid for " + count);
      if (!remaining) {
        remaining = next;
        next = 12;
      }
    }
    expect([remaining, next]).toEqual([12, 12]);
  }
});

test("grid aligns after filtering and preserves search position", async ({
  page,
}) => {
  await page.goto("/projects");
  await page.evaluate(() => document.fonts.ready);
  const grid = page.locator(".archiveGrid");
  const search = page.locator("#search");
  for (const width of [320, 390, 768, 1440, 1920]) {
    await page.setViewportSize({ width, height: 900 });
    for (const [query, count] of [
      ["", 10],
      ["react", 7],
      ["ios status", 1],
      ["unmatched phrase", 0],
    ] as const) {
      await search.evaluate((el) =>
        el.scrollIntoView({ block: "start", behavior: "instant" }),
      );
      const initial = (await search.boundingBox())!.y;
      await search.fill(query);
      await expect(grid.locator(".project")).toHaveCount(count);
      expect(Math.abs((await search.boundingBox())!.y - initial)).toBeLessThan(
        2,
      );
      const stats = await grid.evaluate((el) => {
        const box = el.getBoundingClientRect();
        const list = Array.from(el.children, (c) => c.getBoundingClientRect());
        const far = Math.max(...list.map((r) => r.bottom));
        const coverage = list.reduce(
          (area, r) =>
            area +
            (r.width + parseFloat(getComputedStyle(el).columnGap)) *
              (r.height + parseFloat(getComputedStyle(el).rowGap)),
          0,
        );
        const gap = parseFloat(getComputedStyle(el).rowGap);
        return {
          overflows:
            document.documentElement.scrollWidth > innerWidth ||
            [...el.children].some(
              (c) =>
                c.scrollWidth > c.clientWidth + 1 ||
                c.scrollHeight > c.clientHeight + 1,
            ),
          filled:
            !list.length ||
            Math.abs(coverage / (box.width + gap) - (far - box.top + gap)) < 1,
          columns: new Set(list.map((r) => Math.round(r.left))).size,
        };
      });
      expect(stats.overflows, query + " at " + width).toBe(false);
      expect(stats.filled).toBe(true);
      if (count > 1) expect(stats.columns > 1).toBe(width > 700);
    }
    await search.clear();
  }
});

test("centered tiles light up without pointer input and reset on exit", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.goto("/projects");
  for (const width of [390, 768, 1440]) {
    await page.setViewportSize({ width, height: 850 });
    await page.mouse.move(0, 0);
    const first = page.locator(".archiveGrid .project").first();
    const next = page.locator(".archiveGrid .project").nth(2);
    for (const tile of [first, next]) {
      await tile.evaluate((el) =>
        window.scrollBy({
          top:
            el.getBoundingClientRect().top +
            el.getBoundingClientRect().height *
              (el.matches(".portrait") ? 0.25 : 0.5) -
            innerHeight / 2,
          behavior: "instant",
        }),
      );
      await expect(tile).toHaveAttribute("data-centered", "");
      await expect
        .poll(() =>
          tile
            .locator(".vista img")
            .evaluateAll(
              (els) =>
                new Set(els.map((el) => getComputedStyle(el).transform)).size,
            ),
        )
        .toBe(3);
    }
    await expect(first).not.toHaveAttribute("data-centered", "");
    await expect(first.locator(".sign i")).toHaveCSS("transform", "none");
    await page.emulateMedia({ reducedMotion: "reduce" });
    await expect(next.locator(".vista img").first()).toHaveCSS(
      "transform",
      "none",
    );
    await page.emulateMedia({ reducedMotion: "no-preference" });
  }
});

test("paired cards take turns, including after hovering or scrolling back", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/projects");
  await page.evaluate(() => document.fonts.ready);
  const pair = page.locator(".archiveGrid .half");
  const left = pair.first();
  const right = pair.nth(1);
  await expect(left.locator("h3")).toContainText("Heart of India");
  await expect(right.locator("h3")).toContainText("iOS Status Bar");
  const active = page.locator(
    ".archiveGrid :is([data-centered], [data-pointed]) h3",
  );
  const centerAt = (fraction: number) =>
    left.evaluate((el, fraction) => {
      const rect = el.getBoundingClientRect();
      window.scrollBy({
        top: rect.top + fraction * rect.height - innerHeight / 2,
        behavior: "instant",
      });
    }, fraction);
  await centerAt(0.35);
  await expect(active).toHaveText([/Heart of India/]);
  await right.hover();
  await expect(active).toHaveText([/iOS Status Bar/]);
  await expect(left.locator(".sign i")).toHaveCSS("transform", "none");
  await centerAt(0.48);
  await expect(active).toHaveText([/Heart of India/]);
  await expect(right.locator(".sign i")).toHaveCSS("transform", "none");
  await centerAt(0.72);
  await expect(active).toHaveText([/iOS Status Bar/]);
  await centerAt(0.35);
  await expect(active).toHaveText([/Heart of India/]);
  await page.setViewportSize({ width: 390, height: 844 });
  for (const card of [left, right]) {
    await card.evaluate((el) =>
      el.scrollIntoView({ block: "center", behavior: "instant" }),
    );
    await expect(card).toHaveAttribute("data-centered", "");
    await expect(active).toHaveCount(1);
  }
});

test("only the centered job lights up, with manual hover and reduced motion", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.goto("/#experience");
  await page.evaluate(() => document.fonts.ready);
  const jobs = page.locator("#experience .panel");
  const active = page.locator(
    "#experience :is([data-centered], [data-pointed])",
  );
  for (const width of [390, 768, 1440]) {
    await page.setViewportSize({ width, height: 850 });
    for (const index of [0, 1, 2, 1]) {
      const job = jobs.nth(index);
      await job.evaluate((el) =>
        el.scrollIntoView({ behavior: "instant", block: "center" }),
      );
      await expect(job).toHaveAttribute("data-centered", "");
      await expect(active).toHaveCount(1);
      await expect(job.locator("h3")).toHaveCSS("color", "rgb(181, 228, 255)");
    }
  }
  await jobs.first().hover({ position: { x: 100, y: 230 } });
  await expect(jobs.first()).toHaveAttribute("data-pointed", "");
  await expect(active).toHaveCount(1);
  await page.mouse.move(0, 0);
  await expect(jobs.nth(1)).toHaveAttribute("data-centered", "");
  await page.emulateMedia({ reducedMotion: "reduce" });
  await expect(active).toHaveCount(0);
});

test("scrolling the archive selects exactly one project in reading order", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.goto("/projects");
  await page.evaluate(() => document.fonts.ready);
  const grid = page.locator(".archiveGrid");
  const titles = await grid.locator("h3").allTextContents();
  expect(titles.slice(0, 5).map((s) => s.trim())).toEqual([
    "AI Que Cards",
    "Boom-Box.ai",
    "EMNIST Character Classifier",
    "Heart of India Ordering Platform",
    "iOS Status Bar",
  ]);
  for (const width of [390, 1440]) {
    await page.setViewportSize({ width, height: 900 });
    const seen = await grid.evaluate(async (el) => {
      const frames: string[] = [];
      const top = el.getBoundingClientRect().top + scrollY - innerHeight / 2;
      const end = document.documentElement.scrollHeight - innerHeight;
      for (let y = top; y < end + 64; y += 64) {
        window.scrollTo({ top: y, behavior: "instant" });
        await new Promise(requestAnimationFrame);
        const active = el.querySelectorAll("[data-centered], [data-pointed]");
        if (active.length !== 1)
          throw Error(
            "Expected one active card at " + y + ", got " + active.length,
          );
        const title = active[0].querySelector("h3")!.textContent!;
        if (title !== frames.at(-1)) frames.push(title);
      }
      return frames;
    });
    expect(seen).toEqual(titles);
  }
});
