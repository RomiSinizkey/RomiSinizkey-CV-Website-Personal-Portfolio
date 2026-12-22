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

test("answers a question it does not recognize, stays open, and starts fresh when reopened", async ({ page }) => {
  await open(page, "#/");
  await askAssistant(page, "what is the weather");
  const reply = page.getByText('I understood: "what is the weather"');
  await expect(reply).toBeVisible();
  await expect(page.getByPlaceholder("Ask something...")).toBeFocused();

  await page.getByRole("button", { name: "Close chat" }).click();
  await expect(page.getByPlaceholder("Ask something...")).toBeHidden();
  await page.getByRole("button", { name: "Ask AI assistant" }).click();
  await expect(page.getByText(/^Ask me about Romi/)).toBeVisible();
  await expect(reply).toBeHidden();
});
