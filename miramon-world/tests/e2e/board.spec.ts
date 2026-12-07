// Problem-solving board (2026-11-30 redesign): PC + iPad layout and touch operation checks.
import { test, expect, type Page } from '@playwright/test';
import { SHOTS } from './helpers';

const CLUES = ['k_water', 'e_water60', 'e_channel', 'k_labor', 'e_farm60', 'k_loss', 'e_retention', 'e_delivery70', 'e_shelf', 'e_pricelog', 'k_price', 'k_household', 'k_env'];
const mon = (id: string) => ({ id, level: 5, exp: 0, form: 1, obtainedAt: 1 });
function saveAtGreenland(boards: Record<string, unknown> = {}) {
  return {
    version: 1, createdAt: 1, updatedAt: 1, playTimeSec: 10, player: { name: 'テスト', gender: 'girl', hair: 'brown', jacket: 'red' },
    location: { map: 'greenland', x: 1600, y: 1500 }, partner: 'ener', companion: 'ener',
    monsters: Object.fromEntries(['ener', 'aqua', 'friz', 'logi', 'tech', 'agri'].map((i) => [i, mon(i)])), seen: ['ener', 'aqua', 'friz', 'logi', 'tech', 'agri'],
    techs: [], clues: CLUES, flags: { 'p.letter': true, 'p.starter': true, 'p.cleared': true, 's1.boardReady': true },
    stages: { prologue: 'cleared', stage01: 'open', stage02: 'locked', stage03: 'locked' }, stageBest: {}, mira: 300, items: {}, labDecor: [], opened: [], boards, favorites: [],
  };
}
const phase2Board = (sorted: Record<string, string>) => ({ phase: 2, maxPhase: 2, sorted, sortMistakes: 0, pos: [], edges: [], stakeholders: {}, solutions: [], checks: 0, done: false });
const INFO_IDS = ['i_water', 'i_water60', 'i_channel', 'i_labor', 'i_farm60', 'i_loss', 'i_retention', 'i_delivery70', 'i_shelf', 'i_pricelog', 'i_price', 'i_household', 'i_env'];
const ALL_SORTED: Record<string, string> = { ...Object.fromEntries(INFO_IDS.map((i) => [i, 'sure'])), i_price: 'guess', i_env: 'condition' };

async function bootBoard(page: Page, boards: Record<string, unknown> = {}) {
  await page.goto('/');
  await page.evaluate((s) => localStorage.setItem('miramon-world/save/v1', JSON.stringify(s)), saveAtGreenland(boards));
  await page.reload();
  await page.click('[data-testid=btn-continue]');
  await page.waitForTimeout(1200);
  await page.evaluate(() => (window as any).__MW.openScreen('board', { stage: 'stage01' }));
  await expect(page.locator('[data-testid=board]')).toBeVisible();
  await page.waitForTimeout(500);
}

type Box = { x: number; y: number; width: number; height: number };
const overlaps = (a: Box, b: Box) => a.x < b.x + b.width - 1 && a.x + a.width > b.x + 1 && a.y < b.y + b.height - 1 && a.y + a.height > b.y + 1;
async function nodeBoxes(page: Page) {
  return page.$$eval('.react-flow__node', (els) => els.map((e) => { const r = e.getBoundingClientRect(); return { id: e.getAttribute('data-id'), x: r.x, y: r.y, width: r.width, height: r.height }; }));
}

test.describe('problem-solving board', () => {
  test('iPad (touch): tap to connect, arrows visible and following, zoom, wide mode, no overlaps, saved', async ({ browser }) => {
    const ctx = await browser.newContext({ viewport: { width: 1024, height: 768 }, hasTouch: true });
    const page = await ctx.newPage();
    await bootBoard(page, { stage01: phase2Board(ALL_SORTED) });
    await expect(page.locator('[data-testid=flow-map]')).toBeVisible();
    // default layout: no two cards overlap
    const boxes = await nodeBoxes(page);
    expect(boxes.length).toBe(13);
    for (const a of boxes) for (const b of boxes) if (a.id! < b.id!) expect(overlaps(a, b), `${a.id} / ${b.id}`).toBe(false);
    // touch: tap a card, then tap the target card
    const tapLink = async (a: string, b: string) => { await page.tap(`[data-testid=fnode-${a}] .bn-head`); await page.tap(`[data-testid=fnode-${b}] .bn-head`); };
    await tapLink('rain', 'water');
    await tapLink('water', 'prod');
    await tapLink('prod', 'shortage');
    await expect(page.locator('.react-flow__edge')).toHaveCount(3);
    // arrows are visible: each path has length on screen and an arrowhead marker
    const vis = await page.$$eval('.react-flow__edge path.react-flow__edge-path', (ps) => ps.map((p) => { const r = p.getBoundingClientRect(); return { w: r.width + r.height, marker: (p.getAttribute('marker-end') ?? '').includes('url(') }; }));
    for (const v of vis) { expect(v.w).toBeGreaterThan(20); expect(v.marker).toBe(true); }
    // an arrow is not hidden under a card: its mid point is outside every node rect
    const mid = await page.$$eval('.react-flow__edge path.react-flow__edge-path', (ps) => ps.map((p) => { const path = p as SVGPathElement; const m = path.getPointAtLength(path.getTotalLength() / 2); const ctm = path.getScreenCTM()!; return { x: m.x * ctm.a + ctm.e, y: m.y * ctm.d + ctm.f }; }));
    const nb = await nodeBoxes(page);
    for (const m of mid) expect(nb.some((b) => m.x > b.x && m.x < b.x + b.width && m.y > b.y && m.y < b.y + b.height)).toBe(false);
    // the arrow follows a dragged card
    const d0 = await page.locator('.react-flow__edge[data-id="c--water--prod"] path.react-flow__edge-path').getAttribute('d');
    const hb = (await page.locator('[data-testid=fnode-prod] .bn-head').boundingBox())!;
    await page.mouse.move(hb.x + 40, hb.y + 8); await page.mouse.down(); await page.mouse.move(hb.x + 40, hb.y + 70, { steps: 6 }); await page.mouse.up();
    expect(await page.locator('.react-flow__edge[data-id="c--water--prod"] path.react-flow__edge-path').getAttribute('d')).not.toBe(d0);
    // zoom in changes the viewport scale
    const t0 = await page.locator('.react-flow__viewport').getAttribute('style');
    await page.tap('[data-testid=zoom-in]');
    await page.waitForTimeout(300);
    expect(await page.locator('.react-flow__viewport').getAttribute('style')).not.toBe(t0);
    await page.tap('[data-testid=zoom-fit]');
    // wide mode hides side panels and enlarges the canvas
    const w0 = (await page.locator('[data-testid=flow-map]').boundingBox())!.width;
    await page.tap('[data-testid=btn-wide]');
    await expect(page.locator('[data-testid=plan-panel]')).toHaveCount(0);
    await page.waitForTimeout(300);
    expect((await page.locator('[data-testid=flow-map]').boundingBox())!.width).toBeGreaterThan(w0 + 150);
    await page.screenshot({ path: `${SHOTS}/30_board_ipad_wide.png` });
    await page.tap('[data-testid=btn-wide]');
    // undo goes back one action at a time: first the card move, then the last arrow
    await page.tap('[data-testid=btn-undo]');
    await expect(page.locator('.react-flow__edge')).toHaveCount(3);
    await page.tap('[data-testid=btn-undo]');
    await expect(page.locator('.react-flow__edge')).toHaveCount(2);
    // progress is saved and restored after closing
    await page.tap('[data-testid=close]');
    await page.evaluate(() => (window as any).__MW.openScreen('board', { stage: 'stage01' }));
    await expect(page.locator('.react-flow__edge')).toHaveCount(2);
    await page.screenshot({ path: `${SHOTS}/31_board_ipad.png` });
    await ctx.close();
  });

  test('PC 1280x720: header parts do not overlap, phase 1 drag-and-drop sorting works', async ({ page }) => {
    await bootBoard(page);
    const title = (await page.locator('.pb-title').boundingBox())!;
    const help = (await page.locator('.pb-help').boundingBox())!;
    const loc = (await page.locator('.pb-loc').boundingBox())!;
    expect(overlaps(title, help)).toBe(false);
    expect(overlaps(title, loc)).toBe(false);
    // drag a card onto the "guess" bin with the mouse
    const card = page.locator('[data-testid=info-i_price]');
    await card.scrollIntoViewIfNeeded();
    const a = (await card.boundingBox())!;
    const bin = (await page.locator('[data-testid=bin-guess]').boundingBox())!;
    await page.mouse.move(a.x + 50, a.y + 40); await page.mouse.down();
    await page.mouse.move(a.x + 80, a.y + 90, { steps: 4 }); await page.mouse.move(bin.x + bin.width / 2, bin.y + bin.height / 2, { steps: 8 });
    await page.mouse.up();
    await expect(page.locator('[data-testid=info-i_price]')).toHaveCount(0);
    await expect(page.locator('[data-testid=bin-guess]')).toContainText('値上げするかもしれない');
    // the sorting result is saved
    const sorted = await page.evaluate(() => (window as any).__MW.store.get().save.boards.stage01.sorted);
    expect(sorted.i_price).toBe('guess');
    await page.screenshot({ path: `${SHOTS}/32_board_pc_sort.png` });
  });
});
