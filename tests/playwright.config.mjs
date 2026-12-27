import { defineConfig, devices } from "@playwright/test";
// PW_CHROMIUM: path to a Chromium already on this computer. ALL_BROWSERS=1 adds the Safari and Firefox engines.
const own = process.env.PW_CHROMIUM ? { launchOptions: { executablePath: process.env.PW_CHROMIUM } } : {};
const chrome = (name, device) => ({ name, use: { ...devices[device], defaultBrowserType: "chromium", browserName: "chromium", ...own } });
export default defineConfig({
  testDir: ".", timeout: 30000, fullyParallel: true, workers: 2, retries: 0,
  reporter: [["list"], ["html", { open: "never" }]],
  use: { baseURL: "http://localhost:8155", timezoneId: "Asia/Kolkata", screenshot: "only-on-failure" },
  webServer: { command: "node serve.mjs", url: "http://localhost:8155", reuseExistingServer: false },
  projects: [
    chrome("computer", "Desktop Chrome"), chrome("android", "Pixel 7"), chrome("iphone-size", "iPhone 13"),
    ...(process.env.ALL_BROWSERS ? [{ name: "safari", use: { ...devices["iPhone 13"] } }, { name: "firefox", use: { ...devices["Desktop Firefox"] } }] : []),
  ],
});
