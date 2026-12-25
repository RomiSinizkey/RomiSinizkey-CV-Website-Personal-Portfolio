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

test("the intro lasts two and a half seconds of the page's own clock", async ({ page }) => {
  await openWithStoppedClock(page);
  await page.clock.runFor(2400);
  await page.clock.runFor(50); // gives React the time to draw what the first 2400 ms changed
  await expect(page.locator(intro)).not.toHaveClass(/ll-hidden/);
  await expect(page.locator(content)).toBeHidden();

  await page.clock.runFor(100);
  await expect(page.locator(content)).toBeVisible();
  await page.clock.runFor(1000);
  await expect(page.locator(intro)).toHaveCount(0);
  await expectHome(page);
});

test("the intro takes about two and a half seconds", async ({ page, browserName }) => {
  // WebKit has no limit in real time: without a graphics card it draws so slowly that the page can appear seconds late,
  // whatever the intro does. There, only the test above checks the length.
  test.skip(browserName === "webkit", "measures the drawing speed of the test machine");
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
  expect(await duration.jsonValue()).toBeGreaterThan(2300);
  expect(await duration.jsonValue()).toBeLessThan(3500); // room for a slow test machine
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

test("the page appears even if the font never finishes loading", async ({ page }) => {
  await page.route("**/*.woff2", () => {}); // never answered
  await page.goto("./#/about", { waitUntil: "commit" });
  await expect(page.locator(intro)).toBeVisible();
  await expect(page.locator(content)).toBeVisible({ timeout: 4500 }); // the intro and the same 2 s of room as before
});
