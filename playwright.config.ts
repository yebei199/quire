import { defineConfig } from '@playwright/test';

const port = Number(process.env.QUIRE_PORT ?? 5194);

// 画廊的端到端检查：本机 Chrome 打开 examples/，量渲染结果（可读性、无障碍、交互）。
// PLAYWRIGHT_CHROME 指到本机 Chrome；不给就用 Playwright 自带的 Chromium。
export default defineConfig({
  testDir: './e2e',
  testMatch: '*.spec.ts',
  outputDir: './test-results',
  fullyParallel: false,
  timeout: 60_000,
  workers: 1,
  webServer: {
    command: 'bunx vite --config vite.config.ts',
    url: `http://127.0.0.1:${port}/`,
    reuseExistingServer: true,
  },
  use: {
    baseURL: `http://127.0.0.1:${port}/`,
    browserName: 'chromium',
    viewport: { width: 1600, height: 1000 },
    launchOptions: {
      ...(process.env.PLAYWRIGHT_CHROME
        ? { executablePath: process.env.PLAYWRIGHT_CHROME }
        : {}),
      args: ['--force-device-scale-factor=1'],
    },
  },
});
