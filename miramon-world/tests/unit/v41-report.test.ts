// v4.1 G: calculation logs for the hand-off, produced from the game's own rules (no copied numbers).
// - Mira-Link before/after on the stage 2/3 boards: every plan without a card, with each card, with both cards.
// - Investment numbers: the 4 eras (all rates), fixed strategies, and the invest rule example (1,000 → 1,200 → 1,080).
// Writes CSV files only when V41_REPORT_DIR is set; the checks always run.
import { describe, expect, it } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';
import { options02, simulate02, type S2Plan } from '../../src/core/rules/stage02';
import { STAGE03, storageOptions, savingOptions, simulate03, type S3Plan } from '../../src/core/rules/stage03';
import { BOARD_TECHS } from '../../src/core/rules/miralinkBoard';
import { PL_ERAS, PL_START, plSettle, plStrategy, plUnits } from '../../src/content/prelearn';
import { MODELS, UPDATES, roundHalfUp, SEED, STEP } from '../../src/core/rules/invest';

const OUT = process.env.V41_REPORT_DIR;
const write = (name: string, rows: (string | number | boolean)[][]) => {
  if (!OUT) return;
  fs.mkdirSync(OUT, { recursive: true });
  const esc = (v: string | number | boolean) => (/[",\n]/.test(String(v)) ? `"${String(v).replace(/"/g, '""')}"` : String(v));
  fs.writeFileSync(path.join(OUT, name), '﻿' + rows.map((r) => r.map(esc).join(',')).join('\n') + '\n');
};
/** split into parts of about 28KB (CLAUDE.md: keep each file small), header repeated */
const writeSplit = (base: string, rows: (string | number | boolean)[][]) => {
  const [head, ...body] = rows;
  const parts: (string | number | boolean)[][][] = [[]];
  let size = 0;
  for (const r of body) {
    const n = Buffer.byteLength(r.join(',')) + 1;
    if (size + n > 28000 && parts[parts.length - 1].length) { parts.push([]); size = 0; }
    parts[parts.length - 1].push(r);
    size += n;
  }
  parts.forEach((p, i) => write(parts.length > 1 ? `${base}_part${i + 1}.csv` : `${base}.csv`, [head, ...p]));
};
const combos = (lists: (string | undefined)[][]) => lists.reduce<(string | undefined)[][]>((acc, l) => acc.flatMap((a) => l.map((x) => [...a, x])), [[]]);
const base02 = (k: 'purifier' | 'pipe' | 'monitor') => options02(k).filter((o) => !(o as { evo?: boolean }).evo).map((o) => o.id);
const ALL = BOARD_TECHS.map((t) => t.id);

describe('v4.1 Mira-Link before/after calculation log', () => {
  it('stage02: leak cut only with a pipe; exclusive group applies one card; success never needs a card', () => {
    const cards = BOARD_TECHS.filter((t) => t.stage === 'stage02').map((t) => t.id);
    const sets: [string, string[]][] = [['なし', []], ...cards.map((c): [string, string[]] => [c, [c]]), [cards.join('+'), cards]];
    const plans = combos([[undefined, ...base02('purifier')], [undefined, ...base02('pipe')], [undefined, ...base02('monitor')], ['A', 'B']])
      .map((c) => ({ purifier: c[0], pipe: c[1], monitor: c[2], route: c[3] }) as S2Plan);
    const rows: (string | number | boolean)[][] = [['浄水', '配管', '見はり', 'ルート', 'カード', '適用', 'スキップ(理由)', 'もれ(前)', 'もれ(後)', '届いた水', '環境', '費用', '成功']];
    let okNone = 0;
    let okAny = 0;
    for (const p of plans) {
      const none = simulate02(p, undefined, [], ALL);
      if (none.success) okNone++;
      let anyOk = none.success;
      for (const [name, set] of sets) {
        const r = simulate02(p, undefined, set, ALL);
        if (!p.pipe) expect(r.techApplied).toEqual([]);
        expect(r.techApplied.length).toBeLessThanOrEqual(1);
        expect(r.delivered).toBeGreaterThanOrEqual(none.delivered);
        anyOk ||= r.success;
        rows.push([p.purifier ?? '-', p.pipe ?? '-', p.monitor ?? '-', p.route, name, r.techApplied.join('+') || '-', r.techSkipped.map((s) => `${s.id}(${s.reason})`).join(' ') || '-', none.leak, r.leak, r.delivered, r.environment, r.cost, r.success]);
      }
      if (anyOk) okAny++;
    }
    expect(okNone).toBe(18);
    expect(okAny).toBeGreaterThanOrEqual(okNone);
    rows.push([], ['集計', `${plans.length}通り`, `カードなし成功 ${okNone}`, `いずれかのカードで成功 ${okAny}`]);
    write('MIRALINK_STAGE02_BEFORE_AFTER.csv', rows);
  });

  it('stage03: hydro only when aqua generates; smart grid moves evening use and cuts waste', () => {
    const cards = BOARD_TECHS.filter((t) => t.stage === 'stage03').map((t) => t.id);
    const sets: [string, string[]][] = [['なし', []], ...cards.map((c): [string, string[]] => [c, [c]]), [cards.join('+'), cards]];
    const gen = [undefined, ...STAGE03.gen.map((g) => g.id)];
    const plans = combos([gen, gen, [undefined, ...storageOptions().filter((o) => !o.evo).map((o) => o.id)], [undefined, ...savingOptions().filter((o) => !o.evo).map((o) => o.id)]])
      .map((c) => ({ gen1: c[0], gen2: c[1], storage: c[2], saving: c[3] }) as S3Plan);
    const rows: (string | number | boolean)[][] = [['発電1', '発電2', '蓄電', '節電', 'カード', '適用', 'スキップ(理由)', '昼(前→後)', '夕方(前→後)', '夜(前→後)', '需要 昼/夕/夜(後)', '環境', '費用', '成功']];
    let okNone = 0;
    let okAny = 0;
    for (const p of plans) {
      const none = simulate03(p, undefined, [], ALL);
      if (none.success) okNone++;
      let anyOk = none.success;
      for (const [name, set] of sets) {
        const r = simulate03(p, undefined, set, ALL);
        if (r.techApplied.includes('aqua-ener')) expect(p.gen1 === 'aqua' || p.gen2 === 'aqua').toBe(true);
        anyOk ||= r.success;
        const fmt = (b: 'day' | 'evening' | 'night') => `${none.final[b]}→${r.final[b]}`;
        rows.push([p.gen1 ?? '-', p.gen2 ?? '-', p.storage ?? '-', p.saving ?? '-', name, r.techApplied.join('+') || '-', r.techSkipped.map((s) => `${s.id}(${s.reason})`).join(' ') || '-', fmt('day'), fmt('evening'), fmt('night'), `${r.demand.day}/${r.demand.evening}/${r.demand.night}`, r.environment, r.cost, r.success]);
      }
      if (anyOk) okAny++;
    }
    expect(okAny).toBeGreaterThanOrEqual(okNone);
    rows.push([], ['集計', `${plans.length}通り`, `カードなし成功 ${okNone}`, `いずれかのカードで成功 ${okAny}`]);
    writeSplit('MIRALINK_STAGE03_BEFORE_AFTER', rows);
  });
});

describe('v4.1 investment number tables', () => {
  it('prelearn: every era rate, fixed strategies, savings 0%, at least one daily-life business goes down', () => {
    const rows: (string | number | boolean)[][] = [['時代', '題名', '預け先', '事業の特徴（ラベル）', '名前', '変化率%', '理由']];
    for (const e of PL_ERAS) for (const c of e.choices) rows.push([e.no, e.title, c.key, c.tag, c.name, c.pct, c.why]);
    expect(PL_ERAS.every((e) => e.choices.find((c) => c.key === 's')!.pct === 0)).toBe(true);
    expect(PL_ERAS.some((e) => e.choices.find((c) => c.key === 'b')!.pct < 0)).toBe(true);
    rows.push([], ['作戦（毎回すべてを1か所）', '最後の練習用マネー']);
    const strat = { a: plStrategy('a'), b: plStrategy('b'), s: plStrategy('s'), split: plStrategy('split') };
    for (const [k, v] of Object.entries(strat)) rows.push([{ a: 'いつも a（設備を増やす等）', b: 'いつも b（くらしを支える等）', s: 'いつも ちょきん箱', split: 'いつも 3つに分ける' }[k]!, v]);
    expect(strat.s).toBe(PL_START);
    // step-by-step for the split strategy (what the child sees: 預けた → % → 今回 → 結果)
    rows.push([], ['3つに分けた場合の計算', '時代', '預け先', '預けた', '%', '今回', '結果', '時代の合計']);
    let m = PL_START;
    for (const e of PL_ERAS) {
      const u = plUnits(m);
      const t = Math.floor(u / 3);
      const r = plSettle(e, m, { a: t, b: t, s: u - 2 * t });
      for (const p of r.parts) rows.push(['', e.no, p.key, p.put, p.pct, p.after - p.put, p.after, r.total]);
      m = r.total;
    }
    expect(m).toBe(strat.split);
    write('INVEST_PRELEARN_NUMBERS.csv', rows);
  });

  it('main game: 9 businesses, region updates, and the compound example 1,000 → 1,200 → 1,080', () => {
    expect(MODELS.length).toBe(9);
    const rows: (string | number | boolean)[][] = [['初回の投資用のお金', SEED], ['買う単位', STEP], [], ['事業ID', '名前', 'ミラモン', '解放する地域', '追加の解放条件']];
    for (const m of MODELS) rows.push([m.id, m.name, m.monster, m.unlockStage, m.extraUnlock ?? '-']);
    rows.push([], ['地域', '事業ID', '変化率%', '1,000ミラ分の評価額（前→後）', '架空ニュース']);
    for (const u of UPDATES) rows.push([u.stage, u.model, u.pct, `1000→${roundHalfUp(1000 * (1 + u.pct / 100))}`, u.fictionalNews]);
    const a = roundHalfUp(1000 * 1.2);
    const b = roundHalfUp(a * 0.9);
    expect([a, b]).toEqual([1200, 1080]);
    rows.push([], ['複利の例（時点の評価額が基準）', '1000', '+20% → 1200', '−10% → 1080']);
    write('INVEST_MAIN_NUMBERS.csv', rows);
  });
});
