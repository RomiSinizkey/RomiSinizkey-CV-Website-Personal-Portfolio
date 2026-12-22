import {
  askAssistant, clickNavItem, expect, expectAbout, expectAtSection, expectHome, jumpTo, open, recordHighlights,
  scrollEnd, test,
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

test("navbar highlight changes once between two sections while scrolling by hand", async ({ page }) => {
  await open(page, "#/");
  const topOf = (name: string) => page.locator(`#${name}-section`).evaluate((section: HTMLElement) => section.offsetTop);
  const from = await topOf("education");
  const to = await topOf("experience");
  await jumpTo(page, from);

  // Small steps, each drawn before the next, so no position on the way is skipped.
  const scrollSlowly = (start: number, end: number) =>
    page.evaluate(
      async ([first, last]) => {
        const step = Math.sign(last - first) * 40;
        for (let y = first; Math.abs(last - y) > 40; y += step) {
          scrollTo({ top: y, behavior: "instant" });
          await new Promise((drawn) => requestAnimationFrame(() => requestAnimationFrame(drawn)));
        }
      },
      [start, end]
    );

  const highlights = await recordHighlights(page);
  await scrollSlowly(from, to);
  await scrollSlowly(to, from);
  await scrollEnd(page);
  expect(await highlights()).toEqual(["experience", "education"]);
});

test("navbar highlight stays on the clicked section when a smooth scroll drops frames", async ({ page, isMobile }) => {
  await open(page, "#/");
  // Replays a scroll to Experience on a busy device: from just above Education straight to where Experience is
  // the nearest section but Education still fills the screen, and then to the end.
  const start = await page.evaluate(() => {
    const education = document.getElementById("education-section")!.offsetTop;
    const experience = document.getElementById("experience-section")!.offsetTop;
    const stop = (education + experience) / 2 - innerHeight * 0.35 + 50;
    const scrollInstantly = window.scrollTo.bind(window) as (options: ScrollToOptions) => void;
    window.scrollTo = (async ({ top }: ScrollToOptions) => {
      scrollInstantly({ top: stop, behavior: "instant" });
      await new Promise((drawn) => setTimeout(drawn, 200));
      scrollInstantly({ top, behavior: "instant" });
    }) as typeof window.scrollTo;
    return education - innerHeight / 2;
  });
  await page.evaluate((top) => window.scrollBy({ top: top - scrollY, behavior: "instant" }), start);
  await scrollEnd(page);

  const highlights = await recordHighlights(page);
  await clickNavItem(page, "Experience", isMobile);
  await expectAtSection(page, "Experience");
  expect(await highlights()).toEqual(["experience"]);
});

test("navbar highlight follows the last of several quick clicks, then manual scrolling", async ({ page, isMobile }) => {
  await open(page, "#/");
  const highlights = await recordHighlights(page);
  for (const name of ["Skills", "About", "Experience"]) await clickNavItem(page, name, isMobile);
  await expectAtSection(page, "Experience");
  expect(await highlights()).toEqual(["skills", "about", "experience"]);

  await jumpTo(page, 0);
  expect((await highlights()).at(-1)).toBe("home");
});

test("navbar highlight is right after Back and Forward, and after the window changes size", async ({ page }) => {
  const expectHighlighted = (name: string) =>
    expect(page.locator(`nav a[href="#${name.toLowerCase()}-section"][aria-current]`)).toHaveCount(2);

  await open(page, "#/");
  await jumpTo(page, await page.locator("#skills-section").evaluate((section: HTMLElement) => section.offsetTop));
  await expectHighlighted("Skills");
  await page.evaluate(() => (location.hash = "#/about"));
  await expectHighlighted("About");
  await page.goBack();
  await expectHighlighted("Skills");
  await scrollEnd(page); // browsers save the position for Back only once scrolling has settled
  await page.goForward();
  await expectHighlighted("About");
  await page.goBack();
  await expectHighlighted("Skills");

  // A taller window makes every section taller, so an earlier one is now in view at the same scroll position.
  const { width, height } = page.viewportSize()!;
  await page.setViewportSize({ width, height: height * 2 });
  await scrollEnd(page);
  const nearest = await page.evaluate(() => {
    const line = scrollY + innerHeight * 0.35;
    const distance = (section: HTMLElement) => Math.abs(section.offsetTop - line);
    const sections = [...document.querySelectorAll<HTMLElement>("#main-content section[id$='-section']")];
    return sections.reduce((best, section) => (distance(section) < distance(best) ? section : best)).id.replace("-section", "");
  });
  expect(nearest).not.toBe("skills");
  await expectHighlighted(nearest);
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
