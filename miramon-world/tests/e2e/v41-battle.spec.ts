// v4.1 battle (2026-12-07): field layout (3 allies, no overlap), barrier break intro, hint panel → 「ヒントどおりに入れる」,
// cancel a chosen action, Mira-Link tutorial (once), final battle starts at gauge 50.
import { test, expect } from '@playwright/test';
import { readBoss } from './helpers';

const mon = (id: string) => ({ id, level: 6, exp: 60, form: 1, obtainedAt: 1 });
const IDS = ['logi', 'aqua', 'agri', 'friz'];
const save = {
  version: 1, createdAt: 1, updatedAt: 1, playTimeSec: 10, player: { name: 'テスト', gender: 'girl', hair: 'brown', jacket: 'red' },
  location: { map: 'greenland', x: 1600, y: 1500 }, partner: 'agri', companion: 'agri',
  monsters: Object.fromEntries(IDS.map((i) => [i, mon(i)])), seen: IDS, techs: ['agri-aqua', 'friz-logi'], clues: [],
  flags: { 'p.letter': true, 'p.starter': true, 'p.bag': true, 'p.cleared': true }, stages: { prologue: 'cleared', stage01: 'open', stage02: 'locked', stage03: 'locked' },
  stageBest: {}, mira: 300, items: {}, labDecor: [], opened: [], boards: {}, favorites: [],
  v4: { xp: 0, levelPaid: [], regions: { stage01: 'planApproved' }, approved: { stage01: { stage: 'stage01', team: ['aqua', 'agri', 'friz', 'logi'], techs: [], plan: {}, score: {}, usedActions: [], at: 1 } }, achievements: {}, log: {}, processed: [], party: ['agri', 'aqua', 'friz'] },
};

for (const [dev, W, H] of [['pc', 1280, 720], ['ipad', 1024, 768]] as const) {
  test(`最終バトル：画面配置・ヒント・とりけし・ミラリンク説明（${dev}）`, async ({ page }) => {
    await page.setViewportSize({ width: W, height: H });
    await page.goto('/');
    await page.evaluate((x) => { localStorage.clear(); localStorage.setItem('miramon-world/save/v1', JSON.stringify(x)); }, save);
    await page.reload();
    await page.click('[data-testid=btn-continue]');
    await page.waitForTimeout(800);
    await page.evaluate(() => (window as unknown as { __MW: { openScreen: (s: string, p: unknown) => void } }).__MW.openScreen('party', { stage: 'stage01', mode: 'final' }));
    await page.click('[data-testid=btn-party-go]');
    await expect(page.locator('[data-testid=bt-barrier-break]')).toBeVisible();
    await expect(page.locator('[data-testid=bt-gauge]')).toContainText('50/100');
    // 3 allies on the field, not overlapping, inside the screen
    const boxes = await page.$$eval('[data-testid^=bt-ally-]', (els) => els.map((e) => { const r = e.getBoundingClientRect(); return [r.x, r.y, r.width, r.height]; }));
    expect(boxes.length).toBe(3);
    for (let i = 0; i < 3; i++) for (let j = i + 1; j < 3; j++) {
      // v6 final: allies stand staggered (x 20/38/24%, y 40/55/76%), so check the rectangles, not only x
      const [ax, ay, aw, ah] = boxes[i], [bx, by, bw, bh] = boxes[j];
      expect(ax + aw <= bx + 1 || bx + bw <= ax + 1 || ay + ah <= by + 1 || by + bh <= ay + 1).toBe(true);
    }
    for (const [x, y, w, h] of boxes) expect(x >= 0 && y >= 0 && x + w <= W && y + h <= H).toBe(true);
    // v5: guess the boss's next move first; then hint panel → auto, then cancel one choice
    await readBoss(page);
    await page.click('[data-testid=bt-hint]');
    await expect(page.locator('[data-testid=bt-hintpanel]')).toBeVisible();
    await page.click('[data-testid=bt-auto]');
    const cancel = page.locator('[data-testid^=act-cancel-]');
    await expect(cancel.first()).toBeVisible();
    const before = await cancel.count();
    await cancel.first().click();
    await expect(cancel).toHaveCount(before - 1);
    await expect(page.locator('text=▶ つぎにえらぶ仲間')).toBeVisible();
    // play on: the Mira-Link tip appears once when a link is usable (gauge 50 → 100 after 2 turns)
    let tip = 0;
    for (let t = 0; t < 30; t++) {
      if (await page.locator('.bt-result').count()) break;
      await readBoss(page);
      if (await page.locator('[data-testid=bt-link-tip]').count()) { tip++; await page.click('[data-testid=bt-link-tip-ok]'); }
      if (!(await page.locator('[data-testid=bt-hintpanel]').count())) await page.click('[data-testid=bt-hint]');
      await page.click('[data-testid=bt-auto]');
      await page.click('[data-testid=bt-confirm]');
      await page.waitForTimeout(400);
    }
    expect(tip).toBe(1);
    await expect(page.locator('.bt-result')).toBeVisible();
  });
}
