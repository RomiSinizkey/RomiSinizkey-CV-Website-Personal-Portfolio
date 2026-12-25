import { expect, expectAtSection, expectHome, open, scrollEnd, test } from "./helpers";

const routes = [
  { hash: "#/", heading: "Romi Sinizkey", tabTitle: "Romi Sinizkey — Software Developer | Computer Science Student" },
  { hash: "#/about", heading: "About Me", tabTitle: "About — Romi Sinizkey" },
  { hash: "#/projects", heading: "Projects", tabTitle: "Projects — Romi Sinizkey" },
  { hash: "#/education", heading: "Education", tabTitle: "Education — Romi Sinizkey" },
  { hash: "#/experience", heading: "Experience", tabTitle: "Experience — Romi Sinizkey" },
];

for (const { hash, heading, tabTitle } of routes) {
  test(`${hash} opens directly and survives a refresh`, async ({ page }) => {
    // includeHidden: these pages are inert under the Under Construction overlay in production builds.
    const title = page.getByRole("heading", { level: 1, name: heading, includeHidden: true });

    await open(page, hash);
    await expect(title).toBeAttached();
    await expect(page).toHaveTitle(tabTitle);

    await page.reload();
    await expect(title).toBeAttached();
    expect(new URL(page.url()).hash).toBe(hash);
  });
}

for (const hash of ["#/nope", "#/about/nope"]) {
  test(`unknown address ${hash} goes to the top of Home`, async ({ page }) => {
    await open(page, hash);
    await expectHome(page);
    expect(new URL(page.url()).hash).toBe("#/");
    expect(await scrollEnd(page)).toBe(0);
  });
}

for (const name of ["About", "Skills", "Contact"]) {
  test(`#${name.toLowerCase()}-section link opens that section`, async ({ page }) => {
    await open(page, `#${name.toLowerCase()}-section`);
    await expectAtSection(page, name);
  });
}

for (const hash of ["#/", "#/about"]) {
  test(`the ID badge shows the profile photo on ${hash}`, async ({ page }) => {
    await open(page, hash);
    const photo = page.getByRole("img", { name: "Portrait of Romi Sinizkey" });
    await photo.scrollIntoViewIfNeeded();
    await expect.poll(() => photo.evaluate((image: HTMLImageElement) => image.complete && image.naturalWidth)).toBe(480);
    const { width, height } = await photo.evaluate((image: HTMLElement) => ({ width: image.offsetWidth, height: image.offsetHeight }));
    expect([width, height], "fills the circle").toEqual([86, 86]);
  });
}

test("the Contact section has the published links, and no phone number is shown", async ({ page }) => {
  await open(page, "#contact-section");
  const links = page.locator("#contact-section a");
  await expect(links).toHaveText(["Resume", "Email", "LinkedIn", "GitHub"]);
  const addresses = (selector: string) => page.locator(`${selector} a`).evaluateAll((all) => all.map((a) => (a as HTMLAnchorElement).href));
  expect(await addresses("#contact-section"), "the same as in the hero").toEqual(await addresses("#home-section .homeQuickLinks"));
  await expect(page.locator('a[href^="tel:"]')).toHaveCount(0);
});

test("#languages-section, now part of Education, still opens the right place", async ({ page }) => {
  await open(page, "#languages-section");
  await expectAtSection(page, "Education");
});

test("the page source has the metadata, once each and without contact details", async ({ request }) => {
  const html = await (await request.get("./")).text(); // as sent, before any JavaScript runs
  for (const tag of ["<title>", 'name="description"', 'property="og:title"', 'property="og:image"', 'rel="canonical"']) {
    expect(html.split(tag), tag).toHaveLength(2);
  }
  expect(html.indexOf("<meta charset"), "browsers look for it in the first 1024 bytes only").toBeLessThan(900);
  const data = JSON.parse(/<script type="application\/ld\+json">(.*?)<\/script>/s.exec(html)![1]);
  expect(data).toMatchObject({ "@type": "Person", name: "Romi Sinizkey", jobTitle: "Software Developer" });
  expect(data.knowsAbout).toContain("SQL");
  expect(html).not.toMatch(/@gmail|mailto:|tel:/);
});

test.describe("with the intro animation", () => {
  test.use({ skipIntro: false });

  test("a section link opens that section once the intro ends", async ({ page }) => {
    await page.goto("./#skills-section", { waitUntil: "commit" }); // open() would wait until the intro is over
    await expect(page.locator(".logo-loader-overlay")).toBeVisible();
    await expect(page.locator(".logo-loader-overlay")).toBeHidden({ timeout: 10_000 });
    await expectAtSection(page, "Skills");
  });
});
