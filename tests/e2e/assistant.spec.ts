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

test("works with the keyboard alone: Tab stays inside and closing returns to the button", async ({ page, isPhone }) => {
  await open(page, "#/");
  const launcher = page.getByRole("button", { name: "Ask AI assistant" });
  const dialog = page.getByRole("dialog", { name: "AI Assistant" });
  const input = dialog.getByRole("textbox", { name: "Message" });
  const closeButton = dialog.getByRole("button", { name: "Close chat" });

  await launcher.focus();
  await page.keyboard.press("Enter");
  // Touch screens start at the messages, so the on-screen keyboard does not cover the chat.
  await expect(isPhone ? dialog.getByRole("log") : input).toBeFocused();

  await input.focus();
  await page.keyboard.press("Tab"); // the send button is disabled, so the input is last
  await expect(closeButton).toBeFocused();
  await page.keyboard.press("Shift+Tab");
  await expect(input).toBeFocused();

  await page.keyboard.press("Escape");
  await expect(dialog).toBeHidden();
  await expect(launcher).toBeFocused();

  await page.keyboard.press("Enter");
  await closeButton.focus();
  await page.keyboard.press("Enter");
  await expect(dialog).toBeHidden();
  await expect(launcher).toBeFocused();
});

test("announces messages, shows typing dots, and can be closed while replying", async ({ page }) => {
  await open(page, "#/");
  await askAssistant(page, "what is the weather");
  const dialog = page.getByRole("dialog", { name: "AI Assistant" });

  const dot = await dialog.locator(".aiw-typing-dot").first().boundingBox();
  expect(dot?.width).toBeGreaterThan(3);
  await expect(dialog.getByPlaceholder("Ask something...")).toBeFocused();

  // role="log" is what makes screen readers read new messages aloud.
  const messages = dialog.getByRole("log", { name: "Messages" });
  await expect(messages).toContainText("You:what is the weather");
  await expect(messages).toContainText('Assistant:I understood: "what is the weather"');

  await dialog.getByPlaceholder("Ask something...").fill("another question");
  await dialog.getByRole("button", { name: "Send message" }).click();
  await expect(dialog.getByPlaceholder("Ask something...")).toBeFocused();
  await page.keyboard.press("Escape");
  await expect(dialog).toBeHidden();
});

test("a slow download of the stars causes no browser warning", async ({ page }) => {
  // Browsers check about 3 seconds after loading whether everything preloaded was used.
  await page.route("**/ParticlesBackground*", async (route) => {
    await new Promise((resolve) => setTimeout(resolve, 4000));
    await route.continue();
  });
  await open(page, "#/");
  await page.getByRole("button", { name: "Ask AI assistant" }).click();
  await expect(page.getByRole("dialog").locator("canvas")).toHaveCount(2, { timeout: 10_000 });
});

test("one tap reaches the input and the send button on a phone", async ({ page, isPhone }) => {
  test.skip(!isPhone, "about touch screens");
  await open(page, "#/");
  await page.getByRole("button", { name: "Ask AI assistant" }).tap();
  const input = page.getByPlaceholder("Ask something...");
  await input.tap();
  await expect(input).toBeFocused();
  await input.fill("skills");
  await page.getByRole("button", { name: "Send message" }).tap();
  await expectAtSection(page, "Skills");
});

test("closes with a click outside", async ({ page }) => {
  await open(page, "#/");
  await page.getByRole("button", { name: "Ask AI assistant" }).click();
  await expect(page.getByRole("dialog")).toBeVisible();
  await page.mouse.click(20, 620);
  await expect(page.getByRole("dialog")).toBeHidden();
  await expect(page.getByRole("button", { name: "Ask AI assistant" })).toBeFocused();
});

test("downloads its star effect once, only when first opened", async ({ page }) => {
  const downloads: string[] = [];
  page.on("request", (request) => {
    if (/particles/i.test(request.url())) downloads.push(request.url());
  });
  await open(page, "#/");
  expect(downloads).toEqual([]);

  const dialog = page.getByRole("dialog");
  for (let visit = 0; visit < 2; visit++) {
    await page.getByRole("button", { name: "Ask AI assistant" }).click();
    await expect(dialog.locator("canvas")).toHaveCount(2);
    await dialog.getByRole("button", { name: "Close chat" }).click();
    await expect(dialog).toBeHidden();
  }
  expect(downloads.length).toBeGreaterThan(0);
  expect(new Set(downloads).size, "every file is downloaded once").toBe(downloads.length);
});

test.describe("when the star effect cannot be downloaded", () => {
  test.use({ failOnConsoleProblems: false });

  test("the assistant still works", async ({ page }) => {
    await page.route(/particles/i, (route) => route.abort());
    await open(page, "#/");
    await askAssistant(page, "what is the weather");
    await expect(page.getByText('I understood: "what is the weather"')).toBeVisible();
  });
});
