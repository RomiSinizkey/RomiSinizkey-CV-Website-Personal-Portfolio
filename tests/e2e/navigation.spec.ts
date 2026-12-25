import {
  clickNavItem, expect, expectAbout, expectAtSection, expectHome, jumpTo, open, recordHighlights,
  scrollEnd, test,
} from "./helpers";

test("the home page and the navbar list the sections in the same order, with About first after the hero", async ({ page }) => {
  await open(page, "#/");
  const order = ["home", "about", "projects", "experience", "skills", "education", "contact"].map((name) => `${name}-section`);
  const onPage = page.locator("#main-content section[id$='-section']");
  expect(await onPage.evaluateAll((sections) => sections.map(({ id }) => id))).toEqual(order);
  for (const menu of [".pillNav", "nav:not(.pillNav)"]) {
    const links = page.locator(`${menu} a[href$='-section']`);
    expect(await links.evaluateAll((all) => all.map((link) => link.getAttribute("href")!.slice(1)))).toEqual(order);
  }
  const inBar = page.locator(".pillList > li > a");
  expect(await inBar.evaluateAll((all) => all.map((link) => link.getAttribute("href")!))).toContain("#about-section");
});

for (const from of ["#/", "#/about"]) {
  for (const name of ["Projects", "Experience", "Skills", "Education", "About", "Contact"]) {
    test(`navbar: ${name} from ${from}`, async ({ page, isPhone }) => {
      await open(page, from);
      await clickNavItem(page, name, isPhone);
      await expectAtSection(page, name);
    });
  }
}

for (const name of ["Skills", "Experience"]) {
  test(`navbar: Ctrl/Cmd+click on ${name} opens it in a new tab`, async ({ page, context, isPhone }) => {
    test.skip(isPhone, "phones have no modifier keys");
    await open(page, "#/");

    if (name === "Skills") await page.getByRole("button", { name: /^More/ }).click();
    const newTab = context.waitForEvent("page");
    await page.getByRole("navigation", { name: "Primary" }).getByRole("link", { name }).click({ modifiers: ["ControlOrMeta"] });
    const tab = await newTab;
    await tab.bringToFront(); // browsers pause smooth scrolling in background tabs

    await expectAtSection(tab, name);
    expect(await scrollEnd(page), "the original tab stays where it was").toBe(0);
  });
}

test("a new page opens at the top; Back and Forward return to the previous position", async ({ page }) => {
  await page.setViewportSize({ width: page.viewportSize()!.width, height: 400 }); // so that About is long enough to scroll
  await open(page, "#/about");
  await jumpTo(page, 150);

  await page.getByRole("link", { name: "← Home" }).evaluate((link: HTMLElement) => link.click()); // without scrolling to it
  await expectHome(page);
  expect(await scrollEnd(page)).toBe(0);
  await jumpTo(page, 1500);

  await page.goBack();
  await expectAbout(page);
  expect(Math.abs((await scrollEnd(page)) - 150)).toBeLessThanOrEqual(40);

  await page.goForward();
  await expectHome(page);
  expect(Math.abs((await scrollEnd(page)) - 1500)).toBeLessThanOrEqual(40);
});

test("moving to another page from the very bottom opens it at the top", async ({ page }) => {
  await page.setViewportSize({ width: page.viewportSize()!.width, height: 400 });
  await open(page, "#/about");
  expect(await jumpTo(page, 99_999)).toBeGreaterThan(100);
  await page.getByRole("link", { name: "← Home" }).evaluate((link: HTMLElement) => link.click());
  await expectHome(page);
  expect(await scrollEnd(page)).toBe(0);
});

test("Back returns to the visitor's position, not to the section first linked to", async ({ page, isPhone }) => {
  await open(page, "#/about");
  await clickNavItem(page, "Skills", isPhone);
  await expectAtSection(page, "Skills");
  await jumpTo(page, 1200);

  await page.evaluate(() => (location.hash = "#/about"));
  await expectAbout(page);
  await page.goBack();
  await expectHome(page);
  expect(Math.abs((await scrollEnd(page)) - 1200)).toBeLessThanOrEqual(40);
});

test("navbar highlights the section in view, or the page outside Home", async ({ page, isPhone }) => {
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
  await clickNavItem(page, "Experience", isPhone);
  await expectAtSection(page, "Experience");
  await expectCurrent("Experience", "location");
  expect(await page.evaluate(() => [...(window as unknown as { seen: Set<string> }).seen])).toEqual(["#experience-section"]);

  await open(page, "#/education");
  await expectCurrent("Education", "page");
});

test("navbar highlight changes once between two sections while scrolling by hand", async ({ page }) => {
  await open(page, "#/");
  const topOf = (name: string) => page.locator(`#${name}-section`).evaluate((section: HTMLElement) => section.offsetTop);
  const from = await topOf("experience");
  const to = await topOf("skills");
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
  expect(await highlights()).toEqual(["skills", "experience"]);
});

test("navbar highlight stays on the clicked section when a smooth scroll drops frames", async ({ page, isPhone }) => {
  await open(page, "#/");
  // Replays a scroll to Experience on a busy device: from just above Projects straight to where Experience has
  // started but Projects still shows above it, and then to the end.
  const start = await page.evaluate(() => {
    const experience = document.getElementById("experience-section")!.offsetTop;
    const stop = experience - innerHeight * 0.2;
    const scrollInstantly = window.scrollTo.bind(window) as (options: ScrollToOptions) => void;
    window.scrollTo = (async ({ top }: ScrollToOptions) => {
      scrollInstantly({ top: stop, behavior: "instant" });
      await new Promise((drawn) => setTimeout(drawn, 200));
      scrollInstantly({ top, behavior: "instant" });
    }) as typeof window.scrollTo;
    return document.getElementById("projects-section")!.offsetTop - innerHeight / 2;
  });
  await page.evaluate((top) => window.scrollBy({ top: top - scrollY, behavior: "instant" }), start);
  await scrollEnd(page);

  const highlights = await recordHighlights(page);
  await clickNavItem(page, "Experience", isPhone);
  await expectAtSection(page, "Experience");
  expect(await highlights()).toEqual(["experience"]);
});

test("navbar highlight follows the last of several quick clicks, then manual scrolling", async ({ page, isPhone }) => {
  await open(page, "#/");
  const highlights = await recordHighlights(page);
  for (const name of ["Skills", "About", "Experience"]) await clickNavItem(page, name, isPhone);
  await expectAtSection(page, "Experience");
  expect(await highlights()).toEqual(["skills", "about", "experience"]);

  await jumpTo(page, 0);
  expect((await highlights()).at(-1)).toBe("home");
});

test("a clicked section does not stay highlighted when the visitor scrolls elsewhere on the way", async ({ page, isPhone }) => {
  await open(page, "#/");
  await clickNavItem(page, "About", isPhone);
  await page.waitForFunction(() => scrollY > 100);
  await page.keyboard.press("Home");
  await jumpTo(page, 0); // browsers differ in whether the key itself stops the scroll
  await expect(page.locator('nav a[href="#home-section"][aria-current]')).toHaveCount(2);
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

  // Text wraps more in a narrow window, so sections get taller and another one is now at the same scroll position.
  await page.setViewportSize({ width: 340, height: 700 });
  await scrollEnd(page);
  const started = await page.evaluate(() => {
    const line = scrollY + Math.min(innerHeight * 0.35, 280);
    const sections = [...document.querySelectorAll<HTMLElement>("#main-content section[id$='-section']")];
    return sections.filter((section) => section.offsetTop <= line).at(-1)!.id.replace("-section", "");
  });
  await expectHighlighted(started);
});

test("every section is highlighted in turn while scrolling, also where sections are short", async ({ page }) => {
  await open(page, "#/");
  const highlights = await recordHighlights(page);
  await page.evaluate(async () => {
    const bottom = document.documentElement.scrollHeight - innerHeight;
    for (let y = 0; y <= bottom + 60; y += 60) {
      scrollTo({ top: y, behavior: "instant" });
      await new Promise((drawn) => requestAnimationFrame(() => requestAnimationFrame(drawn)));
    }
  });
  const order = await page.evaluate(() =>
    [...document.querySelectorAll("#main-content section[id$='-section']")].map(({ id }) => id.replace("-section", ""))
  );
  // Recording starts at Home. The last highlight follows the last scroll step a moment later.
  await expect.poll(highlights).toEqual(order.slice(1));
});

for (const [width, height] of [[1280, 800], [900, 1440]]) {
  test(`navbar highlights each clicked section on a screen ${height} pixels high`, async ({ page, isPhone }) => {
    test.skip(isPhone, "about the desktop bar");
    test.slow(); // one smooth scroll per section
    await page.setViewportSize({ width, height });
    await open(page, "#/");
    const names = await page.locator("nav.pillNav a").evaluateAll((links) => links.map((link) => link.getAttribute("href")!));
    for (const href of names) {
      const name = href.replace("#", "").replace("-section", "");
      await clickNavItem(page, name[0].toUpperCase() + name.slice(1), isPhone);
      await scrollEnd(page);
      await expect(page.locator(`nav a[href="${href}"][aria-current="location"]`)).toHaveCount(2);
    }
  });
}

test("navbar menu works with the keyboard and closes with Escape or an outside click", async ({ page, isPhone }) => {
  await open(page, "#/");
  const trigger = page.getByRole("button", isPhone ? { name: "Navigation menu" } : { name: /^More/ });
  const firstItem = page.getByRole("link", { name: isPhone ? "Home" : "Skills" });
  const lastItem = page.getByRole("navigation").getByRole("link", { name: "Contact" });

  await trigger.press("Enter");
  await expect(trigger).toHaveAttribute("aria-expanded", "true");
  await expect(firstItem).toBeFocused();

  if (!isPhone) {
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
