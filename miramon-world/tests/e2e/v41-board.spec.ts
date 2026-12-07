// v4.1 C (2026-12-07): the 5-step board makes the player think — facts first, evidence for each link, hypothesis comparison,
// candidate comparison (+ back to recruit), impact prediction then answer check + an alternative plan, verify table, mid-way save.
import { test, expect } from '@playwright/test';
import { pickEvidence } from './helpers';

const mon = (id: string) => ({ id, level: 3, exp: 0, form: 1, obtainedAt: 1 });
const save = (ids: string[], clues: string[]) => ({
  version: 1, createdAt: 1, updatedAt: 1, playTimeSec: 10, player: { name: 'テスト', gender: 'girl', hair: 'brown', jacket: 'red' },
  location: { map: 'greenland', x: 1600, y: 1500 }, partner: 'agri', companion: 'agri',
  monsters: Object.fromEntries(ids.map((i) => [i, mon(i)])), seen: ids, techs: [], clues,
  flags: { 'p.letter': true, 'p.starter': true, 'p.bag': true, 'p.cleared': true, 's1.boardReady': true }, stages: { prologue: 'cleared', stage01: 'open', stage02: 'locked', stage03: 'locked' },
  stageBest: {}, mira: 300, items: {}, labDecor: [], opened: [], boards: {}, favorites: [],
  v4: { xp: 0, levelPaid: [], regions: { stage01: 'exploring' }, approved: {}, achievements: {}, log: {}, processed: [], party: [] },
});
type W = { __MW: { openScreen: (s: string, p: unknown) => void; store: { get: () => { save: { v4: { boardProg?: Record<string, { step: number; links: number[] }>; log: Record<string, unknown> } } } } } };

test('第1ステージのボード：事実→原因と証拠→仮説の比較→担当の比較→影響の予想→検証表（途中保存して再開）', async ({ page }) => {
  await page.goto('/');
  await page.evaluate((x) => { localStorage.clear(); localStorage.setItem('miramon-world/save/v1', JSON.stringify(x)); }, save(['agri', 'logi'], ['k_household', 'e_shelf', 'e_water60']));
  await page.reload();
  await page.click('[data-testid=btn-continue]');
  await page.waitForTimeout(800);
  const open = () => page.evaluate(() => (window as unknown as W).__MW.openScreen('board5', { stage: 'stage01' }));
  await open();
  // 1. facts are shown before the question; an uncollected fact says so; the answer is not pre-selected
  await expect(page.locator('[data-testid=b5-facts]')).toBeVisible();
  await expect(page.locator('[data-testid=b5-fact-f_shelf]')).toContainText('48人分');
  await expect(page.locator('[data-testid=b5-fact-f_price]')).toContainText('まだ調べていない');
  await expect(page.locator('[data-testid=b5-next]')).toBeDisabled();
  await page.click('[data-testid=b5-p-1]');
  await page.click('[data-testid=b5-next]');
  // 2. link cause → effect, then the evidence card for it
  await page.click('[data-testid=b5-cause-0]'); await page.click('[data-testid=b5-effect-0]');
  await expect(page.locator('[data-testid=b5-evidence]')).toBeVisible();
  await page.click('[data-testid=b5-ev-ev_truck]'); // wrong evidence → hint, still asking
  await expect(page.locator('[data-testid=b5-evidence]')).toBeVisible();
  await page.click('[data-testid=b5-ev-ev_water]');
  await expect(page.locator('[data-testid=b5-edge-ev-0]')).toContainText('水源の能力 60');
  // mid-way save: close and reopen → same position (1 link kept)
  await page.click('[data-testid=close]');
  await page.waitForTimeout(300);
  const prog = await page.evaluate(() => (window as unknown as W).__MW.store.get().save.v4.boardProg?.stage01);
  expect(prog?.step).toBe(1);
  expect(prog?.links).toEqual([0]);
  await page.reload();
  await page.click('[data-testid=btn-continue]');
  await page.waitForTimeout(800);
  await open();
  await expect(page.locator('[data-testid=b5-resumed]')).toBeVisible();
  await expect(page.locator('[data-testid=b5-edge-ev-0]')).toBeVisible();
  for (let i = 1; i < 4; i++) { await page.click(`[data-testid=b5-cause-${i}]`); await page.click(`[data-testid=b5-effect-${i}]`); await pickEvidence(page); }
  // hypothesis comparison: the weak one is explained, the strong one opens the next step
  await expect(page.locator('[data-testid=b5-next]')).toBeDisabled();
  await page.click('[data-testid=b5-hypo-1]');
  await expect(page.locator('[data-testid=b5-hypo-why]')).toContainText('調査結果はない');
  await page.click('[data-testid=b5-hypo-0]');
  await expect(page.locator('[data-testid=b5-hypo-weak]')).toBeVisible();
  await page.click('[data-testid=b5-next]');
  // 3. assign: compare table; aqua is not a companion → go-recruit button
  await page.click('[data-testid=b5-compare]');
  await expect(page.locator('[data-testid=b5-cmp]')).toContainText('費用');
  await expect(page.locator('[data-testid=b5-cmp]')).toContainText('限界');
  await expect(page.locator('[data-testid=b5-goto-aqua]')).toBeVisible();
  await page.click('[data-testid=b5-opt-aqua]'); // not owned → not selected
  await expect(page.locator('[data-testid=b5-next]')).toBeDisabled();
  await page.click('[data-testid=b5-opt-local_water]'); await page.click('[data-testid=b5-next]');
  await page.click('[data-testid=b5-opt-agri]'); await page.click('[data-testid=b5-next]');
  await page.click('[data-testid=b5-opt-local_storage]'); await page.click('[data-testid=b5-next]');
  await page.click('[data-testid=b5-opt-logi]'); await page.click('[data-testid=b5-next]');
  // 4. impact: predict first, then the calculation answers, plus one alternative plan
  await expect(page.locator('[data-testid=b5-next]')).toBeDisabled();
  await expect(page.locator('[data-testid^=b5-truth-]')).toHaveCount(0);
  for (const w of ['residents', 'farmers', 'industry']) await page.click(`[data-testid=b5-pred-${w}-ok]`);
  await expect(page.locator('[data-testid^=b5-truth-]')).toHaveCount(3);
  await expect(page.locator('[data-testid=b5-alt]')).toBeVisible();
  await page.screenshot({ path: 'artifacts/screenshots/v41-board/s1_impact_pc.png' });
  await page.click('[data-testid=b5-next]');
  // 5. verify: before / after / goal / budget together
  await expect(page.locator('[data-testid=b5-vtable]')).toContainText('今のまま');
  await expect(page.locator('[data-testid=b5-vtable]')).toContainText('予算');
  await page.click('[data-testid=b5-verify]');
  const log = await page.evaluate(() => Object.keys((window as unknown as W).__MW.store.get().save.v4.log));
  expect(log).toEqual(expect.arrayContaining(['board:stage01.problem', 'board:stage01.evidence', 'board:stage01.hypothesis', 'board:stage01.impact.predict', 'board:stage01.verify']));
  await page.screenshot({ path: 'artifacts/screenshots/v41-board/s1_verify_pc.png' });
});

test('ボードの「仲間にしに行く」：ボードを閉じて、その場所まで歩いて行く', async ({ page }) => {
  await page.goto('/');
  await page.evaluate((x) => { localStorage.clear(); localStorage.setItem('miramon-world/save/v1', JSON.stringify(x)); }, { ...save(['agri'], []), flags: { 'p.letter': true, 'p.starter': true, 'p.bag': true, 'p.cleared': true, 's1.board': true } });
  await page.reload();
  await page.click('[data-testid=btn-continue]');
  await page.waitForTimeout(800);
  await page.evaluate(() => (window as unknown as W).__MW.openScreen('board5', { stage: 'stage01' }));
  await page.click('[data-testid=b5-goto-aqua]');
  await expect(page.locator('[data-testid=board5]')).toHaveCount(0);
  await expect(page.locator('[data-testid=btn-nav]')).toContainText('移動中', { timeout: 5000 });
});
