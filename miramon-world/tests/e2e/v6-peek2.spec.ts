import { test } from '@playwright/test';
import { boot, type W } from './v5save';
import { save6 } from './v6kit';
import { STAGES6 } from '../../src/content/v6';
test('peek board', async ({ page }) => {
  const id = (process.env.ST ?? 'stage04') as 'stage04';
  const st = STAGES6[id];
  const found = st.board.nodes.map((n) => n.id);
  const s = save6(['agri', 'aqua', 'friz', 'logi'], [], {});
  (s as any).v6 = { ver: 60, regions: { [id]: { step: process.env.STEP ?? 'board', spots: st.spots.map((x) => x.id), found, edges: process.env.EDGES ? st.board.truth.map((r) => ({ from: r.from, to: r.to })) : [], placed: {}, runs: [] } }, exp: {}, practice: { cash: 3000, lots: [], day: 0, trades: [], next: 1, resets: 0 }, done: [] };
  await boot(page, s);
  await page.evaluate((x) => (window as unknown as W).__MW.openScreen('quest6', { stage: x }), id);
  await page.waitForTimeout(400);
  if (process.env.CLICK) for (const c of process.env.CLICK.split(',')) await page.click(`[data-testid=${c}]`);
  await page.screenshot({ path: `artifacts/screenshots/v6/peek/${process.env.NAME ?? 'board'}.png`, fullPage: false });
});
