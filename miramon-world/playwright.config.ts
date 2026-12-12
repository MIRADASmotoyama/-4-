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
    // screen/feature specs: test build (dist-e2e, has the window.__MW test hooks)
    { name: 'pc', testIgnore: /normal-play\.spec/, use: { viewport: { width: 1280, height: 720 } } },
    // v4.1 normal play: the STUDENT build (dist, no test hooks) — only clicks and keys, no state injection
    { name: 'student', testMatch: /normal-play\.spec/, use: { baseURL: process.env.STUDENT_URL ?? 'http://127.0.0.1:4175', viewport: { width: 1280, height: 720 } } },
  ],
  webServer: [
    {
      command: 'npx vite preview --outDir dist-e2e --host 127.0.0.1 --port 4173 --strictPort --bypass-lock',
      url: 'http://127.0.0.1:4173',
      reuseExistingServer: true,
      timeout: 60_000,
    },
    {
      // student build (what children get): used by the normal-play spec
      command: 'npx vite preview --host 127.0.0.1 --port 4175 --strictPort --bypass-lock',
      url: 'http://127.0.0.1:4175',
      reuseExistingServer: true,
      timeout: 60_000,
    },
    {
      // teacher review prototype: separate build (dist-teacher/), never part of the student build
      command: 'npx vite preview --config vite.teacher.config.ts --host 127.0.0.1 --port 4174 --strictPort --bypass-lock',
      url: 'http://127.0.0.1:4174/teacher.html',
      reuseExistingServer: true,
      timeout: 60_000,
    },
  ],
});
void devices;
