import { expect, test as base, type Page } from "@playwright/test";

type Options = {
  /** Skip the intro animation, as on a second visit in the same tab. */
  skipIntro: boolean;
  /** Fail the test on any console error or warning. Turn off only for tests that cause one on purpose. */
  failOnConsoleProblems: boolean;
};

/** Playwright's test, plus: the intro is skipped by default, and any console error or warning fails the test. */
export const test = base.extend<Options & { isPhone: boolean; checkConsole: void }>({
  skipIntro: [true, { option: true }],
  failOnConsoleProblems: [true, { option: true }],

  // The layout with the round menu button. Not Playwright's isMobile, which Firefox does not support.
  isPhone: async ({ viewport }, run) => run(viewport !== null && viewport.width <= 640),

  context: async ({ context, skipIntro }, run) => {
    if (skipIntro) {
      await context.addInitScript(() => {
        // Not on about:blank, where browsers block sessionStorage.
        if (location.protocol.startsWith("http")) sessionStorage.setItem("romi-portfolio-intro-seen", "1");
      });
    }
    await run(context);
  },

  checkConsole: [
    async ({ page, failOnConsoleProblems }, run) => {
      const problems: string[] = [];
      page.on("pageerror", (error) => problems.push(error.message));
      page.on("console", (message) => {
        // In Firefox, Playwright's own scripts can cause warnings; they are marked "debugger eval code".
        if (message.text().includes("debugger eval code")) return;
        if (message.type() === "error" || message.type() === "warning") problems.push(message.text());
      });
      await run();
      if (failOnConsoleProblems) expect(problems, "console errors and warnings").toEqual([]);
    },
    { auto: true },
  ],
});

export { expect };

/** Opens a route such as "#/about". Goes through about:blank, because changing only the hash does not reload. */
export async function open(page: Page, hash: string) {
  await page.goto("about:blank");
  await page.goto(`./${hash}`);
  await expect(page.locator("#main-content")).toBeAttached();
  await scrollEnd(page);
}

/** Waits until the scroll position has not changed for 30 frames, and returns it. */
export function scrollEnd(page: Page) {
  return page.evaluate(
    () =>
      new Promise<number>((resolve) => {
        let last = window.scrollY;
        let stillFrames = 0;
        const check = () => {
          stillFrames = window.scrollY === last ? stillFrames + 1 : 0;
          last = window.scrollY;
          if (stillFrames >= 30) resolve(Math.round(last));
          else requestAnimationFrame(check);
        };
        requestAnimationFrame(check);
      })
  );
}

export async function jumpTo(page: Page, y: number) {
  await page.evaluate((top) => window.scrollTo({ top, behavior: "instant" }), y);
  return scrollEnd(page);
}

/**
 * The section starts at the top of the screen, allowing for the fixed navbar. The last sections cannot get there when
 * the page ends first; then the page must be at its end, with the start of the section in view.
 */
export async function expectAtSection(page: Page, name: string) {
  const section = page.locator(`#${name.toLowerCase()}-section`);
  await expect(section).toBeAttached();
  await scrollEnd(page);
  const { top, isAtEnd, screenHeight } = await section.evaluate((element) => ({
    top: element.getBoundingClientRect().top,
    isAtEnd: window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 2,
    screenHeight: window.innerHeight,
  }));
  expect(top, `top of the ${name} section`).toBeGreaterThanOrEqual(-5);
  expect(top, `top of the ${name} section`).toBeLessThanOrEqual(isAtEnd ? screenHeight * 0.65 : 130);
}

export async function expectHome(page: Page) {
  await expect(page.getByRole("heading", { level: 1, name: "Romi Sinizkey" })).toBeVisible();
}

export async function expectAbout(page: Page) {
  await expect(page.getByRole("heading", { level: 1, name: /Get to know/ })).toBeVisible();
}

export async function askAssistant(page: Page, question: string) {
  await page.getByRole("button", { name: "Ask AI assistant" }).click();
  const input = page.getByPlaceholder("Ask something...");
  await input.fill(question);
  await input.press("Enter");
}

/** Clicks a navbar destination, opening the phone menu or the desktop "More" dropdown when needed. */
export async function clickNavItem(page: Page, name: string, isPhone: boolean) {
  const nav = page.getByRole("navigation", { name: "Primary" });
  if (isPhone) {
    await page.getByRole("button", { name: "Navigation menu" }).click();
  } else if (["Education", "Skills", "Languages"].includes(name)) {
    await nav.getByRole("button", { name: /^More/ }).click();
  }
  await nav.getByRole("link", { name }).click();
}

/** Starts recording which section the navbar highlights. Returns a function that reads the changes so far, in order. */
export async function recordHighlights(page: Page) {
  await page.evaluate(() => {
    const changes: string[] = [];
    Object.assign(window, { highlightChanges: changes });
    new MutationObserver(() => {
      const href = document.querySelector("nav a[aria-current]")?.getAttribute("href") ?? "none";
      const current = href.replace("#", "").replace("-section", "");
      if (current !== changes.at(-1)) changes.push(current);
    }).observe(document.body, { subtree: true, attributes: true, attributeFilter: ["aria-current"] });
  });
  return () => page.evaluate(() => (window as unknown as { highlightChanges: string[] }).highlightChanges);
}
