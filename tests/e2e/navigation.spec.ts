import {
  askAssistant, clickNavItem, expect, expectAbout, expectAtSection, expectHome, jumpTo, open, scrollEnd, test,
} from "./helpers";

for (const from of ["#/", "#/about"]) {
  for (const name of ["About", "Projects", "Experience", "Education", "Skills", "Languages"]) {
    test(`navbar: ${name} from ${from}`, async ({ page, isMobile }) => {
      await open(page, from);
      await clickNavItem(page, name, isMobile);
      await expectAtSection(page, name);
    });
  }
}

for (const name of ["About", "Experience"]) {
  test(`navbar: Ctrl/Cmd+click on ${name} opens it in a new tab`, async ({ page, context, isMobile }) => {
    test.skip(isMobile, "phones have no modifier keys");
    await open(page, "#/");

    const newTab = context.waitForEvent("page");
    await page.getByRole("navigation", { name: "Primary" }).getByRole("link", { name }).click({ modifiers: ["ControlOrMeta"] });
    const tab = await newTab;
    await tab.bringToFront(); // browsers pause smooth scrolling in background tabs

    await expectAtSection(tab, name);
    expect(await scrollEnd(page), "the original tab stays where it was").toBe(0);
  });
}

test("a new page opens at the top; Back and Forward return to the previous position", async ({ page }) => {
  await open(page, "#/");
  await jumpTo(page, 1500);

  await askAssistant(page, "about");
  await expectAbout(page);
  expect(await scrollEnd(page)).toBe(0);

  await page.goBack();
  await expectHome(page);
  expect(Math.abs((await scrollEnd(page)) - 1500)).toBeLessThanOrEqual(40);

  await page.goForward();
  await expectAbout(page);
});

test("moving between pages from the very bottom always opens at the top", async ({ page }) => {
  await open(page, "#/");
  expect(await jumpTo(page, 99_999)).toBeGreaterThan(1000);
  await askAssistant(page, "about");
  await expectAbout(page);
  expect(await scrollEnd(page)).toBe(0);

  await jumpTo(page, 99_999);
  await page.getByRole("link", { name: "← Home" }).click();
  await expectHome(page);
  expect(await scrollEnd(page)).toBe(0);
});

test("Back returns to the visitor's position, not to the section first linked to", async ({ page }) => {
  await open(page, "#/about");
  await askAssistant(page, "skills");
  await expectAtSection(page, "Skills");
  await jumpTo(page, 1200);

  await askAssistant(page, "about");
  await expectAbout(page);
  await page.goBack();
  await expectHome(page);
  expect(Math.abs((await scrollEnd(page)) - 1200)).toBeLessThanOrEqual(40);
});
