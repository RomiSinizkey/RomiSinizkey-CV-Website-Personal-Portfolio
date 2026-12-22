import type { Page } from "@playwright/test";
import { expect, expectHome, test } from "./helpers";

test.use({ skipIntro: false });

const intro = ".logo-loader-overlay";
const content = "#main-content";

/** Loads the site with the clock stopped, so the intro cannot end by itself. */
async function openWithStoppedClock(page: Page) {
  await page.clock.install({ time: 0 });
  await page.clock.pauseAt(1000);
  await page.goto("./#/");
  await expect(page.locator(intro)).toBeVisible();
  await expect(page.locator(content)).toBeHidden();
}

test("the intro takes about one second", async ({ page }) => {
  // Measured inside the page, from the intro's first frame until the page is visible.
  await page.addInitScript(
    ([introSelector, pageSelector]) => {
      let start = 0;
      const check = () => {
        const main = document.querySelector(pageSelector);
        if (!start && document.querySelector(introSelector)) start = performance.now();
        if (start && main && getComputedStyle(main).visibility === "visible") {
          Object.assign(window, { introMs: performance.now() - start });
        } else requestAnimationFrame(check);
      };
      requestAnimationFrame(check);
    },
    [intro, content]
  );
  await page.goto("./#/");
  await expect(page.locator(content)).toBeVisible();
  const duration = await page.waitForFunction(() => (window as unknown as { introMs?: number }).introMs);
  expect(await duration.jsonValue()).toBeGreaterThan(800);
  expect(await duration.jsonValue()).toBeLessThan(2000); // room for a slow test machine
  await expect(page.locator(intro)).toHaveCount(0);
  await expectHome(page);
});

const waysToSkip: Record<string, (page: Page, isPhone: boolean) => Promise<void>> = {
  "its button": async (page, isPhone) => {
    const button = page.getByRole("button", { name: "Skip intro" });
    await (isPhone ? button.tap() : button.click());
  },
  "the button and the keyboard": async (page) => {
    await page.getByRole("button", { name: "Skip intro" }).focus();
    await page.keyboard.press("Enter");
  },
  Escape: (page) => page.keyboard.press("Escape"),
  "a click or tap anywhere": async (page, isPhone) => {
    await (isPhone ? page.touchscreen.tap(60, 60) : page.mouse.click(60, 60));
  },
};

for (const [name, skip] of Object.entries(waysToSkip)) {
  test(`the intro can be skipped with ${name}`, async ({ page, isPhone }) => {
    await openWithStoppedClock(page);
    await skip(page, isPhone);
    await expect(page.locator(content)).toBeVisible(); // at once: the clock has not moved
    await page.clock.runFor(400);
    await expect(page.locator(intro)).toHaveCount(0);
  });
}

test("the intro plays once per tab", async ({ page }) => {
  await page.goto("./#/");
  await expect(page.locator(content)).toBeVisible();
  await page.reload();
  await expect(page.locator(content)).toBeVisible({ timeout: 700 });
  await expect(page.locator(intro)).toHaveCount(0);
});

test("the page appears even if an image never finishes loading", async ({ page }) => {
  await page.route("**/portrait.jpg", () => {}); // never answered
  await page.goto("./#/about", { waitUntil: "commit" });
  await expect(page.locator(intro)).toBeVisible();
  await expect(page.locator(content)).toBeVisible({ timeout: 3000 });
});
