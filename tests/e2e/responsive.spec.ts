import { expect, open, test } from "./helpers";

for (const width of [320, 375, 390, 640, 768, 820, 1024, 1280, 1440, 1920]) {
  test(`everything fits on a screen ${width} pixels wide`, async ({ page, isPhone }) => {
    test.skip(isPhone, "sets its own widths");
    await page.setViewportSize({ width, height: 800 });
    for (const hash of ["#/", "#/about", "#/projects", "#/experience", "#/education"]) {
      await open(page, hash);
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
