import { defineConfig, devices } from '@playwright/test';

const previewUrl = 'http://127.0.0.1:' + (process.env.SOLAR_PREVIEW_PORT || 4173);

export default defineConfig({
  testDir: './tests',
  testMatch: '*.spec.ts',
  workers: 2,
  use: { baseURL: previewUrl, channel: process.env.PLAYWRIGHT_CHANNEL || undefined },
  webServer: { command: 'node tests/preview.mjs', url: previewUrl, reuseExistingServer: true },
  projects: [
    { name: 'desktop', use: { ...devices['Desktop Chrome'] } },
    { name: 'mobile', use: { ...devices['Pixel 7'], defaultBrowserType: 'chromium' } },
  ],
});
