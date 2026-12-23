import { defineConfig } from "@playwright/test";

// The tests run against the production build in dist/, served under the GitHub Pages base path.
// "npm run test:e2e" builds it first and runs Chromium; "npm run test:e2e:all" runs every browser.
const PORT = 4173;
// An address, not "localhost", which can also mean ::1, where the server would not be listening.
const HOST = "127.0.0.1";
const url = `http://${HOST}:${PORT}/RomiSinizkey-CV-Website-Personal-Portfolio/`;

const desktop = { viewport: { width: 1280, height: 800 } };
const phone = { viewport: { width: 375, height: 667 }, hasTouch: true };

export default defineConfig({
  testDir: "tests/e2e",
  fullyParallel: true,
  forbidOnly: Boolean(process.env.CI),
  workers: process.env.CI ? 2 : undefined,
  reporter: process.env.CI ? [["list"], ["html", { open: "never" }]] : "list",
  use: { baseURL: url, trace: "retain-on-failure" },
  projects: [
    { name: "chromium desktop", use: { ...desktop, browserName: "chromium" } },
    { name: "chromium phone", use: { ...phone, browserName: "chromium", isMobile: true } },
    { name: "firefox desktop", use: { ...desktop, browserName: "firefox" } },
    // Playwright's Firefox cannot emulate a phone (isMobile), only its screen size and touch.
    { name: "firefox phone size", use: { ...phone, browserName: "firefox" } },
    // Safari's engine.
    {
      name: "webkit desktop",
      use: { ...desktop, browserName: "webkit" },
      // On GitHub's machines, which have no graphics card, it draws only 3 to 9 frames per second. Many tests wait for
      // frames, and animations take longer. The defaults are 30 s per test and 5 s per check.
      timeout: 90_000,
      expect: { timeout: 15_000 },
    },
    { name: "webkit phone", use: { ...phone, browserName: "webkit", isMobile: true } },
  ],
  webServer: { command: `npm run preview -- --host ${HOST} --port ${PORT} --strictPort`, url },
});
