import type { Page } from "@playwright/test";
import { askAssistant, clickNavItem, expect, expectHome, open, test } from "./helpers";

test.use({ contextOptions: { reducedMotion: "reduce" }, skipIntro: false });

/** Nothing on the page moves by itself: no running animation, and every canvas keeps its picture. */
async function expectStill(page: Page) {
  const running = () => page.evaluate(() => document.getAnimations().filter((a) => a.playState === "running").length);
  await expect.poll(running, "running animations").toBe(0); // short fades may still be ending
  const picture = () =>
    page.evaluate(() => [...document.querySelectorAll("canvas")].map((canvas) => canvas.toDataURL()).join());
  const before = await picture();
  expect(before.length, "something is drawn").toBeGreaterThan(1000);
  await page.waitForTimeout(500);
  expect((await picture()) === before, "canvases stay the same").toBe(true);
}

test("the page appears at once, without the intro, and nothing moves", async ({ page }) => {
  await page.goto("./#/");
  await expect(page.locator("#main-content")).toBeVisible({ timeout: 1000 });
  await expect(page.locator(".logo-loader-overlay")).toHaveCount(0);
  await expectHome(page);
  await expectStill(page);
  await expect(page.locator(".aiw-launcher-letter.active")).toHaveCount(0);
});

test("the Under Construction letters are in place from the start", async ({ page }) => {
  await open(page, "#/projects");
  await expect(page.locator(".cube.static")).toHaveCount("UNDERCONSTRUCTION".length, { timeout: 500 });
  await expectStill(page);
});

test("navigation jumps to a section instead of scrolling there", async ({ page, isMobile }) => {
  await open(page, "#/");
  const positions = () => page.evaluate(() => (window as unknown as { positions: number[] }).positions);
  await page.evaluate(() => {
    const seen: number[] = [];
    Object.assign(window, { positions: seen });
    addEventListener("scroll", () => seen.push(Math.round(scrollY)));
  });
  await clickNavItem(page, "Languages", isMobile);
  await expect.poll(positions).toHaveLength(1);
  await page.waitForTimeout(300);
  expect(await positions()).toHaveLength(1);
});

test("the assistant works, without moving stars", async ({ page }) => {
  await open(page, "#/");
  await askAssistant(page, "what is the weather");
  await expect(page.getByText('I understood: "what is the weather"')).toBeVisible();
  await expect(page.getByRole("dialog").locator("canvas")).toHaveCount(2);
  await page.waitForTimeout(1200); // the stars fade in
  await expectStill(page);
});
