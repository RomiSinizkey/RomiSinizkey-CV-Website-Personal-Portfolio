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

test("navbar highlights the section in view, or the page outside Home", async ({ page, isMobile }) => {
  // Both the desktop bar and the phone menu are always in the page, so each highlight appears twice.
  const expectCurrent = async (name: string, value: "location" | "page") => {
    const href = `#${name.toLowerCase()}-section`;
    await expect(page.locator(`nav a[href="${href}"][aria-current="${value}"]`)).toHaveCount(2);
    await expect(page.locator("nav a[aria-current]")).toHaveCount(2);
  };

  await open(page, "#/");
  await expectCurrent("Home", "location");
  for (const name of ["Projects", "Skills"]) {
    await jumpTo(page, await page.locator(`#${name.toLowerCase()}-section`).evaluate((section: HTMLElement) => section.offsetTop));
    await expectCurrent(name, "location");
  }

  // After a click, the sections passed on the way must not light up. The site holds the highlight for 1.5 s,
  // so only the first second counts: a slow machine may still be scrolling after that.
  await jumpTo(page, 0);
  await expectCurrent("Home", "location");
  await page.evaluate(() => {
    const seen = new Set<string>();
    let clickedAt = Infinity;
    Object.assign(window, { seen });
    document.addEventListener("click", () => (clickedAt = performance.now()), { capture: true });
    new MutationObserver(() => {
      if (performance.now() - clickedAt > 1000) return;
      document.querySelectorAll("nav a[aria-current]").forEach((link) => seen.add(link.getAttribute("href")!));
    }).observe(document.body, { subtree: true, attributes: true, attributeFilter: ["aria-current"] });
  });
  await clickNavItem(page, "Experience", isMobile);
  await expectAtSection(page, "Experience");
  await expectCurrent("Experience", "location");
  expect(await page.evaluate(() => [...(window as unknown as { seen: Set<string> }).seen])).toEqual(["#experience-section"]);

  await open(page, "#/education");
  await expectCurrent("Education", "page");
});

test("navbar menu works with the keyboard and closes with Escape or an outside click", async ({ page, isMobile }) => {
  await open(page, "#/");
  const trigger = page.getByRole("button", isMobile ? { name: "Navigation menu" } : { name: /^More/ });
  const firstItem = page.getByRole("link", { name: isMobile ? "Home" : "Education" });
  const lastItem = page.getByRole("link", { name: "Languages" });

  await trigger.press("Enter");
  await expect(trigger).toHaveAttribute("aria-expanded", "true");
  await expect(firstItem).toBeFocused();

  if (!isMobile) {
    await page.keyboard.press("ArrowUp");
    await expect(lastItem).toBeFocused();
    await page.keyboard.press("ArrowDown");
    await expect(firstItem).toBeFocused();
  }

  await page.keyboard.press("Escape");
  await expect(trigger).toHaveAttribute("aria-expanded", "false");
  await expect(lastItem).toBeHidden();
  await expect(trigger).toBeFocused();

  await trigger.press("Enter");
  await expect(lastItem).toBeVisible();
  await page.mouse.click(10, 400);
  await expect(lastItem).toBeHidden();

  // Tabbing past the last item also closes it.
  await trigger.press("Enter");
  await expect(firstItem).toBeFocused();
  await lastItem.focus();
  await page.keyboard.press("Tab");
  await expect(lastItem).toBeHidden();
});
