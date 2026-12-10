// v5 (2026-12-08): screenshots of every v5 screen on PC (1280×720) and iPad size (1024×768, touch) for the hand-off,
// plus a measurement of tap targets (real CSS px after the iPad scaling) written to artifacts/screenshots/v5/ui_check_<dev>.json.
// iPad here = the browser at the iPad's size with touch, not a real iPad (not verified on a device).
import { test, expect, type Page } from '@playwright/test';
import { mkdirSync, writeFileSync } from 'node:fs';
import { SHOTS, doResearch51, readBoss } from './helpers';
import { playMission, playQuest1, playQuest2, playQuest3 } from './v5';
import { boot, save, type W } from './v5save';

const open = (page: Page, screen: string, p: unknown) => page.evaluate(([s, x]) => (window as unknown as W).__MW.openScreen(s as string, x), [screen, p] as const);
const close = (page: Page) => page.evaluate(() => (window as unknown as { __MW: { closeOverlay: () => void } }).__MW.closeOverlay());

for (const [dev, width, height] of [['pc', 1280, 720], ['ipad', 1024, 768]] as const) {
  test.describe(`v5 画面（${dev}）`, () => {
    test.use({ viewport: { width, height }, hasTouch: dev === 'ipad' });
    test(`すべての v5 画面を撮影・押せる部品の大きさを計測（${dev}）`, async ({ page }) => {
      test.setTimeout(420_000);
      const errors: string[] = [];
      page.on('pageerror', (e) => errors.push(e.message));
      mkdirSync(`${SHOTS}/v5/${dev}`, { recursive: true });
      const small: Record<string, string[]> = {};
      const shot = async (n: string) => {
        await page.waitForTimeout(250);
        await page.screenshot({ path: `${SHOTS}/v5/${dev}/${n}.png` });
        small[n] = await page.$$eval('.overlay button, .screen button, [data-testid=dialogue] button', (els) => els.filter((e) => {
          const r = e.getBoundingClientRect();
          return r.width > 0 && r.height > 0 && (r.height < 43.5 || r.width < 43.5);
        }).map((e) => `${e.getAttribute('data-testid') ?? e.textContent?.trim().slice(0, 14)} ${Math.round(e.getBoundingClientRect().width)}x${Math.round(e.getBoundingClientRect().height)}`));
      };
      // ---- stage 1: quest (iPad only; PC is taken by v5-quest.spec), future year, thinking record
      const s1 = ['agri', 'aqua', 'friz', 'logi'];
      await boot(page, save({ ids: s1 }));
      await open(page, 'quest5', { stage: 'stage01' });
      await playQuest1(page, s1, [], dev === 'ipad' ? shot : undefined);
      await close(page); // v5.1: the advanced problem opens from the HQ menu (quest5 with adv)
      await open(page, 'quest5', { stage: 'stage01', adv: true });
      await shot('s1-6-future');
      await page.click('[data-testid=s1-fut-run]');
      await shot('s1-7-future-result');
      await close(page);
      await open(page, 'learning', { tab: 'think' });
      await expect(page.locator('[data-testid=think]')).toBeVisible();
      await shot('think-record');
      await close(page);
      // ---- stage 2 / 3 quests
      const s2 = ['aqua', 'gear', 'agri', 'cure'];
      await boot(page, save({ ids: s2, stage: 'stage02', cleared: ['stage01'] }));
      await open(page, 'quest5', { stage: 'stage02' });
      await playQuest2(page, s2, [], shot);
      await close(page);
      await open(page, 'quest5', { stage: 'stage02', adv: true });
      await shot('s2-5-advanced');
      const s3 = ['ener', 'link', 'gear', 'aqua'];
      await boot(page, save({ ids: s3, stage: 'stage03', cleared: ['stage01', 'stage02'] }));
      await open(page, 'quest5', { stage: 'stage03' });
      await playQuest3(page, s3, [], shot);
      await close(page);
      await open(page, 'quest5', { stage: 'stage03', adv: true });
      await shot('s3-5-otherday');
      // ---- missions (recruit + evolution), link notebook + experiment, research
      await boot(page, save({ ids: ['agri', 'aqua'], techs: ['agri-aqua'] }));
      await open(page, 'spmission', { id: 'friz.r' });
      await shot('mission-recruit');
      await playMission(page, { shot });
      await shot('mission-recruit-done');
      await close(page);
      await open(page, 'spmission', { id: 'agri.e' });
      await shot('mission-evo');
      await close(page);
      await open(page, 'links5', {});
      await shot('links-notebook');
      await page.click('[data-testid=links5-open-agri-aqua]');
      await page.click('[data-testid=link5-pred-up]');
      await page.click('[data-testid=link5-run]');
      await shot('link-experiment');
      await close(page);
      await boot(page, save({ ids: ['agri', 'friz'], stage: 'stage02', cleared: ['stage01'] }));
      await open(page, 'invest', {});
      await shot('invest-needs-research');
      await page.click('[data-testid=inv-research-open]');
      await page.waitForSelector('[data-testid=research5]');
      await shot('research');
      await doResearch51(page, 'farm', 'part');
      await page.locator('[data-testid=r51-quality]').scrollIntoViewIfNeeded();
      await shot('research-quality');
      // ---- boss: objective, read the next move, telegraph
      const ids = ['friz', 'logi', 'agri'];
      const approved = { stage01: { stage: 'stage01', team: ids, techs: [], plan: { v5: 'm_friz,m_logi' }, score: {}, usedActions: [], at: 1 } };
      await boot(page, save({ ids, region: 'planApproved', approved, flags: { 's1.board': true } }));
      await open(page, 'battle', { stage: 'stage01', mode: 'final', party: ids });
      await page.waitForTimeout(1500);
      await shot('boss-objective');
      if (await page.locator('[data-testid=bt-support]').count()) {
        await page.locator('[data-testid=bt-support]').scrollIntoViewIfNeeded();
        await shot('boss-support');
      }
      await readBoss(page);
      await shot('boss-read');
      writeFileSync(`${SHOTS}/v5/ui_check_${dev}.json`, JSON.stringify({ device: dev, viewport: [width, height], note: 'buttons under 44 CSS px (after the iPad 0.8 scaling)', small }, null, 1));
      expect(errors).toEqual([]);
    });
  });
}
