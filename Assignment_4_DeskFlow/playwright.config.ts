import { defineConfig } from '@playwright/test';

// Uses the Microsoft Edge already installed on Windows (no browser download needed).
// Local run: requires the Assignment 3 backend on :5000; the frontend is started automatically.
// Live run:  E2E_BASE_URL=https://deskflow-awt.vercel.app npx playwright test
const live = process.env.E2E_BASE_URL;

export default defineConfig({
  testDir: './e2e',
  timeout: live ? 90_000 : 30_000,
  workers: 1,
  reporter: [['list']],
  use: { baseURL: live ?? 'http://localhost:3100', channel: 'msedge', screenshot: 'only-on-failure' },
  webServer: live ? undefined : { command: 'npm run start', url: 'http://localhost:3100', reuseExistingServer: true, timeout: 60_000 },
});
