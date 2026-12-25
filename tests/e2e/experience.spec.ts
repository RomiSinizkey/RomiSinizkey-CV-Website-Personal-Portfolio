import type { Page } from "@playwright/test";
import { expect, jumpTo, open, test } from "./helpers";

const pages = { "the home page": "#/", "its own page": "#/experience" };

/**
 * The section is unfinished on the published site, so it is covered and inert there. This lifts the cover in the
 * test's own browser only. Not needed once Experience is no longer under construction.
 */
async function openUncovered(page: Page, hash: string) {
  await open(page, hash);
  await page.addStyleTag({ content: ".under-construction-overlay { display: none !important; }" });
  await page.locator("[inert]").evaluateAll((elements) => elements.forEach((element) => element.removeAttribute("inert")));
  await page.locator(".timeline").scrollIntoViewIfNeeded();
}

const role = (page: Page, name: string) => page.getByRole("button", { name, exact: true });
const developerDetail = (page: Page) => page.getByText("Contributed to setting up a new environment for onboarding new customers.");
const tutorDetail = (page: Page) => page.getByText("Covered assignments, debugging, and exam prep.");

for (const [place, hash] of Object.entries(pages)) {
  test(`roles on ${place}: the newest is open, and several can be open at once`, async ({ page }) => {
    await openUncovered(page, hash);
    await expect(role(page, "Full-Stack Developer")).toHaveAttribute("aria-expanded", "true");
    await expect(role(page, "Computer Science Tutor")).toHaveAttribute("aria-expanded", "false");
    await expect(developerDetail(page)).toBeVisible();
    await expect(tutorDetail(page)).toBeHidden();

    // A closed card still says what the role was.
    for (const text of ["Jerusalem Multidisciplinary College", "2024 – 2025", "Tutored students in OOP, Data Structures, C++, and Python."]) {
      await expect(page.locator(".timeline").getByText(text)).toBeVisible();
    }
    await expect(page.getByRole("list", { name: "Technologies" }).last().getByRole("listitem")).toHaveText(["C++", "Python"]);

    await role(page, "Computer Science Tutor").click();
    await expect(tutorDetail(page)).toBeVisible();
    await expect(developerDetail(page)).toBeVisible();

    await role(page, "Full-Stack Developer").click();
    await expect(developerDetail(page)).toBeHidden();
    await expect(tutorDetail(page)).toBeVisible();
  });
}

test("the keyboard opens and closes a role", async ({ page }) => {
  await openUncovered(page, "#/experience");
  const tutor = role(page, "Computer Science Tutor");
  await tutor.focus();
  await page.keyboard.press("Enter");
  await expect(tutorDetail(page)).toBeVisible();
  await page.keyboard.press("Space");
  await expect(tutorDetail(page)).toBeHidden();
  await expect(tutor).toBeFocused();
});

const filled = (page: Page) =>
  page.locator(".timeline-fill").evaluate((fill) => fill.getBoundingClientRect().height / fill.parentElement!.offsetHeight);

test("the timeline fills while scrolling", async ({ page }) => {
  await openUncovered(page, "#/");
  const { top, height, screen } = await page.locator(".timeline").evaluate((timeline: HTMLElement) => ({
    top: timeline.getBoundingClientRect().top + scrollY, height: timeline.offsetHeight, screen: innerHeight,
  }));
  await jumpTo(page, top - screen);
  await expect.poll(() => filled(page)).toBe(0);
  await expect(page.locator(".is-reached")).toHaveCount(0);
  await jumpTo(page, top + height / 2 - screen * 0.62);
  await expect.poll(() => filled(page)).toBeGreaterThan(0.3);
  expect(await filled(page)).toBeLessThan(0.7);
  await expect(page.locator(".is-reached")).toHaveCount(1);
  await jumpTo(page, top + height);
  await expect.poll(() => filled(page)).toBeCloseTo(1, 2);
  await expect(page.locator(".is-reached")).toHaveCount(2);
});

test.describe("with reduced motion", () => {
  test.use({ contextOptions: { reducedMotion: "reduce" } });

  test("the timeline is complete before scrolling", async ({ page }) => {
    await open(page, "#/");
    await expect.poll(() => filled(page)).toBeCloseTo(1, 2);
    await expect(page.locator(".is-reached")).toHaveCount(2);
  });
});

test("About and Experience agree about the last job", async ({ page }) => {
  await open(page, "#/about");
  await expect(page.getByText("Former: Full-Stack Developer @ Bridgify (academic internship)")).toBeVisible();
});
