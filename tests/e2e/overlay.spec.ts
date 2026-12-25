import { clickNavItem, expect, expectAtSection, open, test } from "./helpers";

const overlay = ".under-construction-overlay";

for (const name of ["Projects", "Skills", "Education"]) {
  test(`${name} is covered and cannot be used`, async ({ page, isPhone }) => {
    await open(page, "#/");
    await expect(page.locator(overlay)).toHaveCount(0);
    await clickNavItem(page, name, isPhone);
    await expect(page.locator(overlay)).toBeVisible();
    await expect(page.locator(`#${name.toLowerCase()}-section`)).toHaveAttribute("inert");
  });
}

test("finished sections are not covered", async ({ page, isPhone }) => {
  await open(page, "#/");
  for (const name of ["About", "Experience", "Contact", "Home"]) {
    await clickNavItem(page, name, isPhone);
    await expect(page.locator(overlay)).toHaveCount(0);
    await expect(page.locator(`#${name.toLowerCase()}-section`)).not.toHaveAttribute("inert");
  }
});

for (const [width, height] of [[768, 1024], [1280, 720], [2560, 1440]]) {
  for (const name of ["About", "Experience", "Contact"]) {
    test(`${name} is not covered on a screen of ${width} by ${height} pixels`, async ({ page, isPhone }) => {
      test.skip(isPhone, "sets its own sizes");
      await page.setViewportSize({ width, height });
      await open(page, `#${name.toLowerCase()}-section`);
      await expectAtSection(page, name);
      await expect(page.locator(overlay)).toHaveCount(0);
    });
  }
}

test("the overlay appears before much of an unfinished section shows, in both directions", async ({ page }) => {
  await open(page, "#/");
  const { uncovered, screenHeight } = await page.evaluate(async (selector) => {
    const bottom = document.documentElement.scrollHeight - innerHeight;
    const positions = Array.from({ length: Math.ceil(bottom / 100) + 1 }, (_, step) => Math.min(step * 100, bottom));
    let most = 0;
    for (const y of [...positions, ...[...positions].reverse()]) {
      scrollTo({ top: y, behavior: "instant" });
      // The overlay follows in a later frame.
      for (let frame = 0; frame < 4; frame++) await new Promise((drawn) => requestAnimationFrame(drawn));
      if (document.querySelector(selector)) continue;
      const visible = [...document.querySelectorAll("section[inert]")].reduce((sum, section) => {
        const { top, bottom: end } = section.getBoundingClientRect();
        return sum + Math.max(0, Math.min(end, innerHeight) - Math.max(top, 0));
      }, 0);
      most = Math.max(most, visible);
    }
    return { uncovered: most, screenHeight: innerHeight };
  }, overlay);
  expect(uncovered, "something is measured").toBeGreaterThan(0);
  // A third of the screen without its outer tenths, plus one of those tenths, plus the steps in which it is measured.
  expect(uncovered).toBeLessThan(screenHeight * 0.45);
});
