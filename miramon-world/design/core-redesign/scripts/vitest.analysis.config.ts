// Analysis-only vitest config (NOT part of `npm test`). Run from miramon-world/:
//   npx vitest run --config design/core-redesign/scripts/vitest.analysis.config.ts
import { defineConfig } from 'vite';
export default defineConfig({
  test: { include: ['design/core-redesign/scripts/**/*.analysis.ts'], environment: 'node' },
} as any);
