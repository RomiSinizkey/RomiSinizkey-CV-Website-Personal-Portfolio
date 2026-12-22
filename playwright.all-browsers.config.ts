import { defineConfig } from "@playwright/test";
import base from "./playwright.config";

// The same tests in Chromium, Firefox and WebKit (Safari's engine): "npm run test:e2e:all".
// The two extra browsers need "npx playwright install firefox webkit" once.
const desktop = { viewport: { width: 1280, height: 800 } };
const phone = { viewport: { width: 375, height: 667 }, hasTouch: true };

export default defineConfig(base, {
  projects: [
    ...(base.projects ?? []),
    { name: "firefox desktop", use: { ...desktop, browserName: "firefox" } },
    // Playwright's Firefox cannot emulate a phone (isMobile), only its screen size and touch.
    { name: "firefox phone size", use: { ...phone, browserName: "firefox" } },
    { name: "webkit desktop", use: { ...desktop, browserName: "webkit" } },
    { name: "webkit mobile", use: { ...phone, browserName: "webkit", isMobile: true } },
  ],
});
