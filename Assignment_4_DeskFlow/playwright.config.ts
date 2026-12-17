import { defineConfig } from '@playwright/test';

// Uses the Microsoft Edge already installed on Windows (no browser download needed).
// Requires the Assignment 3 backend on :5000. The frontend is started automatically if not running.
export default defineConfig({
  testDir: './e2e',
  timeout: 30_000,
  workers: 1,
  reporter: [['list']],
  use: { baseURL: 'http://localhost:3100', channel: 'msedge', screenshot: 'only-on-failure' },
  webServer: { command: 'npm run start', url: 'http://localhost:3100', reuseExistingServer: true, timeout: 60_000 },
});
