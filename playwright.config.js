import { defineConfig } from '@playwright/test';

const useBuiltFiles = process.env.PAUSA_TEST_DIST === '1';

export default defineConfig({
  testDir: './tests',
  testMatch: '**/*.spec.js',
  workers: 1,
  timeout: 45_000,
  use: {
    baseURL: 'http://127.0.0.1:5173',
    channel: process.env.PAUSA_CHROMIUM_BIN ? undefined : 'msedge',
    launchOptions: { executablePath: process.env.PAUSA_CHROMIUM_BIN },
  },
  webServer: useBuiltFiles
    ? undefined
    : {
        command: 'npm run dev',
        url: 'http://127.0.0.1:5173',
        reuseExistingServer: true,
        timeout: 30_000,
      },
});
