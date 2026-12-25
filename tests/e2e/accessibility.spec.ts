import type { Page } from "@playwright/test";
import { expect, open, test } from "./helpers";

/** What screen readers can reach. Browsers leave out inert content, but Playwright's getByRole does not. */
function reachable(page: Page, role: "heading" | "link" | "button") {
  return page.getByRole("main").getByRole(role).and(page.locator(":not([inert] *)"));
}

test("an unfinished page says so to screen readers, and its content stays hidden", async ({ page }) => {
  await open(page, "#/projects");
  await expect(reachable(page, "heading")).toHaveText(["Under construction"]);
  await expect(page.getByText("This page is not finished yet.")).toBeAttached();
  await expect(reachable(page, "link")).toHaveCount(0);
  await expect(reachable(page, "button")).toHaveCount(0);
});

test("unfinished home page sections are announced by name, and their content stays hidden", async ({ page }) => {
  await open(page, "#/");
  await expect(reachable(page, "heading")).toHaveText([
    "Romi Sinizkey",
    "About Me",
    "Featured Projects",
    "Experience",
    "Full-Stack Developer",
    "Computer Science Tutor",
    "Technical Skills",
    "Education and Languages",
    "Contact",
  ]);
  await expect(page.getByText("This section is under construction.")).toHaveCount(3);
  // Only the four links in the hero, and the same four in Contact.
  await expect(reachable(page, "link")).toHaveCount(8);
});

test("every control is at least 24 by 24 pixels", async ({ page }) => {
  await open(page, "#/");
  await page.getByRole("button", { name: "Ask: quick answers" }).click();
  await expect(page.getByRole("dialog")).toBeVisible();
  for (const control of await page.locator("a:visible, button:visible, textarea:visible").all()) {
    if (await control.evaluate((element) => element.closest("[inert]") !== null)) continue;
    const box = await control.boundingBox();
    const name = (await control.getAttribute("aria-label")) ?? (await control.textContent());
    expect(Math.min(box!.width, box!.height), name ?? "").toBeGreaterThanOrEqual(24);
  }
});
