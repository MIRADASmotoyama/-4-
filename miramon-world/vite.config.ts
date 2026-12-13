import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { fileURLToPath } from 'node:url';

// v6: every JSX text gets furigana through src/ruby/jsx-runtime.ts (see scripts/build-furigana.mjs).
const ruby = (f: string) => fileURLToPath(new URL(`./src/ruby/${f}`, import.meta.url));

export default defineConfig({
  base: './',
  plugins: [react({ jsxImportSource: '@mw/ruby' })],
  resolve: {
    alias: [
      { find: /^@mw\/ruby\/jsx-runtime$/, replacement: ruby('jsx-runtime.ts') },
      { find: /^@mw\/ruby\/jsx-dev-runtime$/, replacement: ruby('jsx-dev-runtime.ts') },
    ],
  },
  build: {
    outDir: 'dist',
    chunkSizeWarningLimit: 2500,
  },
  test: {
    include: ['tests/unit/**/*.test.ts'],
    environment: 'node',
  },
} as any);
