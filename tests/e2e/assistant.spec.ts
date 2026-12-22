import { askAssistant, expect, expectAtSection, open, test } from "./helpers";

test("scrolls to a section from Home", async ({ page }) => {
  await open(page, "#/");
  await askAssistant(page, "skills");
  await expect(page.getByPlaceholder("Ask something...")).toBeHidden();
  await expectAtSection(page, "Skills");
});

test("opens a section from another page, and a refresh returns to it", async ({ page }) => {
  await open(page, "#/about");
  await askAssistant(page, "skills");
  await expectAtSection(page, "Skills");

  await page.reload();
  await expectAtSection(page, "Skills");
});

test("opens the resume PDF in a new tab", async ({ page, context, request }) => {
  await open(page, "#/");
  const newTab = context.waitForEvent("page");
  const pdfRequest = context.waitForEvent("request", (r) => r.url().endsWith(".pdf"));
  await askAssistant(page, "resume");
  await newTab;

  const response = await request.get((await pdfRequest).url());
  expect(response.status()).toBe(200);
  expect(response.headers()["content-type"]).toContain("application/pdf");
});
