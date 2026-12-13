// v4.1 (2026-12-07): student build vs test build.
// Student build (`npm run build` → dist/, the playable ZIP): no window.__MW test hooks, no teacher-scoring tab.
// Test build (`npm run build:e2e` → dist-e2e/, VITE_TEST_HOOKS=1) and the dev server keep the hooks for the E2E specs
// that check single screens. The normal-play E2E (tests/e2e/normal-play.spec.ts) runs against the STUDENT build.
export const TEST_HOOKS: boolean = import.meta.env.VITE_TEST_HOOKS === '1' || !!import.meta.env.DEV;
/** The teacher scoring prototype (no login) is never shown in the student build. */
export const SHOW_TEACHER_PROTO: boolean = TEST_HOOKS;
