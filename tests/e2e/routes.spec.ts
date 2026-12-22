import { expect, expectAtSection, expectHome, open, scrollEnd, test } from "./helpers";

const routes = [
  { hash: "#/", heading: "Romi Sinizkey" },
  { hash: "#/about", heading: /Get to know/ },
  { hash: "#/projects", heading: "Projects" },
  { hash: "#/education", heading: "Education" },
  { hash: "#/experience", heading: "Experience" },
];

for (const { hash, heading } of routes) {
  test(`${hash} opens directly and survives a refresh`, async ({ page }) => {
    // includeHidden: these pages are inert under the Under Construction overlay in production builds.
    const title = page.getByRole("heading", { level: 1, name: heading, includeHidden: true });

    await open(page, hash);
    await expect(title).toBeAttached();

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

for (const name of ["About", "Skills", "Languages"]) {
  test(`#${name.toLowerCase()}-section link opens that section`, async ({ page }) => {
    await open(page, `#${name.toLowerCase()}-section`);
    await expectAtSection(page, name);
  });
}

test.describe("with the intro animation", () => {
  test.use({ skipIntro: false });

  test("a section link opens that section once the intro ends", async ({ page }) => {
    await open(page, "#skills-section");
    await expect(page.locator(".logo-loader-overlay")).toBeVisible();
    await expect(page.locator(".logo-loader-overlay")).toBeHidden({ timeout: 10_000 });
    await expectAtSection(page, "Skills");
  });
});
