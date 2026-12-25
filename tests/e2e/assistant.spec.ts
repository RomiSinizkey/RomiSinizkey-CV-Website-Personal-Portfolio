import { askAssistant, expect, expectAtSection, open, test } from "./helpers";

test("answers with facts, and shows the section only when asked to", async ({ page }) => {
  await open(page, "#/");
  await page.evaluate(() => {
    const record = Object.assign(window, { scrollEvents: 0 });
    window.addEventListener("scroll", () => record.scrollEvents++);
  });
  await askAssistant(page, "who are you");
  await expect(page.getByRole("log")).toContainText("Romi Sinizkey: Computer Science Student and Software Developer.");
  await expect(page.getByRole("button", { name: "Show on page" })).toBeVisible();
  // Every movement since before the question counts. A page that only starts to move now does so within a few frames.
  // Not scrollEnd(): with the assistant open, WebKit draws about one frame per second on GitHub's machines.
  const movement = await page.evaluate(async () => {
    for (let frame = 0; frame < 5; frame++) await new Promise((drawn) => requestAnimationFrame(drawn));
    return { scrollEvents: (window as unknown as { scrollEvents: number }).scrollEvents, position: window.scrollY };
  });
  expect(movement, "answering does not move the page").toEqual({ scrollEvents: 0, position: 0 });

  await page.getByRole("button", { name: "Show on page" }).click();
  await expect(page.getByPlaceholder("Ask something...")).toBeHidden();
  await expectAtSection(page, "About");
});

test("shows a section from another page, and a refresh returns to it", async ({ page }) => {
  await open(page, "#/about");
  await askAssistant(page, "contact");
  await page.getByRole("button", { name: "Show on page" }).click();
  await expectAtSection(page, "Contact");

  await page.reload();
  await expectAtSection(page, "Contact");
});

test("answers about unfinished sections say so, and do not lead there", async ({ page }) => {
  await open(page, "#/");
  await askAssistant(page, "skills");
  await expect(page.getByRole("log")).toContainText("Frontend: React, TypeScript");
  await expect(page.getByText("That section of the site is still being finished.")).toBeVisible();
  await expect(page.getByRole("button", { name: "Show on page" })).toHaveCount(0);
});

test("a topic button is answered like a typed question, and keeps the keyboard in the chat", async ({ page, isPhone }) => {
  await open(page, "#/");
  await page.getByRole("button", { name: "Ask: quick answers" }).click();
  const dialog = page.getByRole("dialog");
  await dialog.getByRole("button", { name: "Availability" }).press("Enter");
  await expect(dialog.getByRole("log")).toContainText("Open to internship / entry-level roles.");
  await expect(dialog.getByRole("button", { name: "Availability" })).toHaveCount(0);
  await expect(isPhone ? dialog.getByRole("log") : dialog.getByRole("textbox")).toBeFocused();
});

test("opens the resume PDF in a new tab", async ({ page, context, request }) => {
  await open(page, "#/");
  await askAssistant(page, "resume");
  const newTab = context.waitForEvent("page");
  const pdfRequest = context.waitForEvent("request", (r) => r.url().endsWith(".pdf"));
  await page.getByRole("dialog").getByRole("link", { name: "Open in a new tab" }).click();
  await newTab;

  const response = await request.get((await pdfRequest).url());
  expect(response.status()).toBe(200);
  expect(response.headers()["content-type"]).toContain("application/pdf");
});

test("answers a question it does not recognize, stays open, and starts fresh when reopened", async ({ page }) => {
  await open(page, "#/");
  await askAssistant(page, "what is the weather");
  const reply = page.getByText(/^I can't answer that one/);
  await expect(reply).toBeVisible();
  await expect(page.getByPlaceholder("Ask something...")).toBeFocused();

  await page.getByRole("button", { name: "Close chat" }).click();
  await expect(page.getByPlaceholder("Ask something...")).toBeHidden();
  await page.getByRole("button", { name: "Ask: quick answers" }).click();
  await expect(page.getByText("What would you like to know?")).toBeVisible();
  await expect(reply).toBeHidden();
});

test("works with the keyboard alone: Tab stays inside and closing returns to the button", async ({ page, isPhone }) => {
  await open(page, "#/");
  const launcher = page.getByRole("button", { name: "Ask: quick answers" });
  const dialog = page.getByRole("dialog", { name: "Quick Answers" });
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
  const dialog = page.getByRole("dialog", { name: "Quick Answers" });

  const dot = await dialog.locator(".aiw-typing-dot").first().boundingBox();
  expect(dot?.width).toBeGreaterThan(3);
  await expect(dialog.getByPlaceholder("Ask something...")).toBeFocused();

  // role="log" is what makes screen readers read new messages aloud.
  const messages = dialog.getByRole("log", { name: "Messages" });
  await expect(messages).toContainText("You:what is the weather");
  await expect(messages).toContainText("Assistant:I can't answer that one.");
  await expect(messages.getByRole("button", { name: "Projects" })).toBeVisible(); // what it can answer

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
  await page.getByRole("button", { name: "Ask: quick answers" }).click();
  await expect(page.getByRole("dialog").locator("canvas")).toHaveCount(2, { timeout: 10_000 });
});

test("one tap reaches the input and the send button on a phone", async ({ page, isPhone }) => {
  test.skip(!isPhone, "about touch screens");
  await open(page, "#/");
  await page.getByRole("button", { name: "Ask: quick answers" }).tap();
  const input = page.getByPlaceholder("Ask something...");
  await input.tap();
  await expect(input).toBeFocused();
  await input.fill("about");
  await page.getByRole("button", { name: "Send message" }).tap();
  await page.getByRole("button", { name: "Show on page" }).tap();
  await expectAtSection(page, "About");
});

test("the heading is one compact bar, and its close button stays easy to hit", async ({ page }) => {
  await open(page, "#/");
  await page.getByRole("button", { name: "Ask: quick answers" }).click();
  const close = page.getByRole("button", { name: "Close chat" });
  await close.click({ trial: true }); // waits until the opening animation has ended
  const button = (await close.boundingBox())!;
  expect(Math.min(button.width, button.height)).toBeGreaterThanOrEqual(44);
  expect((await page.locator(".aiw-topbar").boundingBox())!.height).toBeLessThanOrEqual(40);

  // Its lower edge reaches below the bar, and must not be under the messages.
  await page.mouse.click(button.x + button.width / 2, button.y + button.height - 3);
  await expect(page.getByRole("dialog")).toBeHidden();
});

test("closes with a click outside", async ({ page }) => {
  await open(page, "#/");
  await page.getByRole("button", { name: "Ask: quick answers" }).click();
  await expect(page.getByRole("dialog")).toBeVisible();
  await page.mouse.click(20, 620);
  await expect(page.getByRole("dialog")).toBeHidden();
  await expect(page.getByRole("button", { name: "Ask: quick answers" })).toBeFocused();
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
    await page.getByRole("button", { name: "Ask: quick answers" }).click();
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
    await expect(page.getByText(/^I can't answer that one/)).toBeVisible();
  });
});
