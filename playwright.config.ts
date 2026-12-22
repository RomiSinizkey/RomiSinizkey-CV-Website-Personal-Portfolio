import { defineConfig } from "@playwright/test";

// The tests run against the production build in dist/, served under the GitHub Pages base path.
// "npm run test:e2e" builds it first.
const PORT = 4173;
const url = `http://localhost:${PORT}/RomiSinizkey-CV-Website-Personal-Portfolio/`;

export default defineConfig({
  testDir: "tests/e2e",
  fullyParallel: true,
  forbidOnly: Boolean(process.env.CI),
  retries: process.env.CI ? 1 : 0,
  workers: process.env.CI ? 2 : undefined,
  reporter: process.env.CI ? [["list"], ["html", { open: "never" }]] : "list",
  use: { baseURL: url, trace: "retain-on-failure" },
  projects: [
    { name: "desktop", use: { viewport: { width: 1280, height: 800 } } },
    { name: "mobile", use: { viewport: { width: 375, height: 667 }, isMobile: true, hasTouch: true } },
  ],
  webServer: { command: `npm run preview -- --port ${PORT} --strictPort`, url },
});
