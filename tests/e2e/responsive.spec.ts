import { expect, open, test } from "./helpers";

const pages = { "#/": /^Romi Sinizkey/, "#/about": /^About/, "#/projects": /^Projects/, "#/experience": /^Experience/, "#/education": /^Education/ };

for (const width of [320, 375, 390, 640, 768, 820, 1024, 1280, 1440, 1920]) {
  test(`everything fits on a screen ${width} pixels wide`, async ({ page, isPhone }) => {
    test.skip(isPhone, "sets its own widths");
    await page.setViewportSize({ width, height: 800 });
    // Loads the site once and moves between its pages. After several loads in one tab on a slow computer, WebKit warns
    // that files were preloaded but not used, although they were.
    await open(page, "#/");
    for (const [hash, title] of Object.entries(pages)) {
      await page.evaluate((address) => (location.hash = address), hash);
      await expect(page).toHaveTitle(title);
      const problems = await page.evaluate(() => {
        const found: string[] = [];
        if (document.documentElement.scrollWidth > innerWidth) found.push("the page scrolls sideways");
        const range = document.createRange();
        for (const box of document.querySelectorAll("#main-content .card, #main-content .section-content")) {
          const limits = box.getBoundingClientRect();
          const walker = document.createTreeWalker(box, NodeFilter.SHOW_TEXT);
          while (walker.nextNode()) {
            range.selectNodeContents(walker.currentNode);
            for (const { left, right } of range.getClientRects()) {
              if (left < limits.left - 1 || right > limits.right + 1) found.push(walker.currentNode.textContent ?? "");
            }
          }
        }
        return found;
      });
      expect(problems, hash).toEqual([]);
    }
  });
}
