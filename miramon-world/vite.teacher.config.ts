// Separate build for the teacher review prototype. It is NOT part of the student game build (dist/):
// `npm run build:teacher` writes dist-teacher/, to be opened only on the teacher's own device.
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  base: './',
  plugins: [react()],
  build: {
    outDir: 'dist-teacher',
    emptyOutDir: true,
    rollupOptions: { input: 'teacher.html' },
  },
  preview: { port: 4174 },
});
