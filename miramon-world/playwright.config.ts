import { defineConfig, devices } from '@playwright/test';
import { existsSync } from 'node:fs';

const exe = existsSync('/opt/pw-browsers/chromium') ? '/opt/pw-browsers/chromium' : undefined;

// E2E runs against the production build served by `vite preview` (port 4173), not the dev server,
// so hot reloads from code edits can never affect a test run. `npm run test:e2e` builds first.
export default defineConfig({
  testDir: 'tests/e2e',
  timeout: 240_000,
  expect: { timeout: 10_000 },
  fullyParallel: false,
  workers: 1,
  reporter: [['list']],
  use: {
    baseURL: 'http://127.0.0.1:4173',
    viewport: { width: 1280, height: 720 },
    launchOptions: exe ? { executablePath: exe } : {},
    trace: 'off',
  },
  projects: [
    { name: 'pc', use: { viewport: { width: 1280, height: 720 } } },
  ],
  webServer: [
    {
      command: 'npx vite preview --host 127.0.0.1 --port 4173 --strictPort',
      url: 'http://127.0.0.1:4173',
      reuseExistingServer: true,
      timeout: 60_000,
    },
    {
      // teacher review prototype: separate build (dist-teacher/), never part of the student build
      command: 'npx vite preview --config vite.teacher.config.ts --host 127.0.0.1 --port 4174 --strictPort',
      url: 'http://127.0.0.1:4174/teacher.html',
      reuseExistingServer: true,
      timeout: 60_000,
    },
  ],
});
void devices;
