// v5.1 models: water network connections, the energy day, link condition experiments and mission simulations.
import { describe, expect, it } from 'vitest';
import { connProblem, connReady, leakSpots, s2Run, s2RunSolved } from '../../src/core/v5/s2net';
import { s2Simulate, s2Solved } from '../../src/core/v5/s2';
import { S3_MAIN, S3_TRANSFER, firstShort } from '../../src/core/v5/s3day';
import { s3Simulate, s3Solved } from '../../src/core/v5/s3';
import { LINK_CONDS, experimentAt, linkConclusion } from '../../src/core/v5/links51';
import { LINK_SPECS as LINKS5 } from '../../src/core/v5/links5';
import { MISSION_SIMS, simGrid } from '../../src/core/v5/missionSims';
import { MISSIONS as MISSIONS5 } from '../../src/core/v5/missions';

describe('第2地域：水の道のつなぎ方', () => {
  const plan = ['src_spring', 'm_aqua', 'm_gear'];
  it('家庭を畑・工場用の線につなぐと、量が足りても失敗（検査していない水）', () => {
    expect(s2Solved(s2Simulate(plan))).toBe(true);
    const bad = s2Run(plan, { homes: 'other', farm: 'other', factory: 'other' });
    expect(bad.unsafe).toBe(true);
    expect(bad.homes).toBe(0);
    expect(s2RunSolved(bad)).toBe(false);
    expect(connProblem({ homes: 'other' })).toMatch(/検査/);
  });
  it('正しくつなげば成功、つなぎ方が決まるまでは流せない', () => {
    expect(s2RunSolved(s2Run(plan, { homes: 'drink', farm: 'other', factory: 'other' }))).toBe(true);
    expect(connReady({ homes: 'drink', farm: 'other' })).toBe(false);
  });
  it('もれの場所の数は もれの割合で変わる', () => {
    expect(leakSpots(0.5)).toBe(5);
    expect(leakSpots(0.15)).toBeLessThan(leakSpots(0.5));
    expect(leakSpots(0)).toBe(0);
  });
});

describe('第3地域：1日の電気', () => {
  it('何もしない日は、どこかの時間で足りなくなる（最初に足りなくなる時間がわかる）', () => {
    const d = s3Simulate([], S3_MAIN);
    expect(s3Solved(d)).toBe(false);
    expect(firstShort(d)).not.toBeNull();
  });
  it('別の日（雨で風のない日）は本番の日と天気がちがう', () => {
    expect(S3_TRANSFER.weather).not.toBe(S3_MAIN);
  });
});

describe('ミラリンク：条件をかえた実験', () => {
  it('13種類すべてに条件が2つ以上あり、条件によって効き方がちがう', () => {
    expect(Object.keys(LINK_CONDS).sort()).toEqual(LINKS5.map((l) => l.id).sort());
    for (const id of Object.keys(LINK_CONDS)) {
      const cs = LINK_CONDS[id];
      expect(cs.length).toBeGreaterThanOrEqual(2);
      const gains = cs.map((c) => { const r = experimentAt(id, c.id); return r.lowerBetter ? r.without - r.with : r.with - r.without; });
      expect(new Set(gains).size, id).toBeGreaterThan(1);
      expect(Math.max(...gains), id).toBeGreaterThan(0);
    }
  });
  it('まとめは2条件をためしてから。「いつも良い」とは言わない', () => {
    const id = 'agri-aqua';
    expect(linkConclusion(id, ['dry'])).toBeNull();
    const c = linkConclusion(id, ['dry', 'wet'])!;
    expect(c).toMatch(/ほとんど変わらなかった|ちがった/);
    expect(c).not.toMatch(/いつも/);
  });
});

describe('24ミッション：シミュレーションと条件の変化', () => {
  it('24ミッションすべてにシミュレーションがある', () => {
    expect(Object.keys(MISSION_SIMS).sort()).toEqual(MISSIONS5.map((m) => m.id).sort());
  });
  for (const [id, sim] of Object.entries(MISSION_SIMS)) {
    it(`${id}: 両方の条件に答えがあり、最初の答えのどれかが条件の変化で通らなくなる。でたらめでは通りにくい`, () => {
      const grid = simGrid(sim);
      const [a, b] = sim.conds.map((c) => c.id);
      const okA = grid.filter((g) => sim.run(g, a).ok);
      const okB = grid.filter((g) => sim.run(g, b).ok);
      expect(okA.length, 'cond A solvable').toBeGreaterThan(0);
      expect(okB.length, 'cond B solvable').toBeGreaterThan(0);
      expect(okA.some((g) => !sim.run(g, b).ok), 'A answer fails B').toBe(true);
      expect(okA.length / grid.length, 'random rarely passes').toBeLessThan(0.5);
      expect(sim.run(Object.fromEntries(sim.knobs.map((k) => [k.id, k.init])), a).ok, 'init does not pass').toBe(false);
    });
  }
});

import { applySupport, startBattle, telegraphVisible } from '../../src/core/rules/battle';
import { bossSupportFor } from '../../src/core/v5/bossSupport';
describe('ボス戦 v5.1', () => {
  it('調査ずみ（foresight）なら予想しなくても予告が見える。旧セーブは予想または「そのまま見る」', () => {
    expect(telegraphVisible(startBattle('stage01', 'final', ['friz'], { foresight: true }))).toBe(true);
    expect(telegraphVisible(startBattle('stage01', 'final', ['friz']))).toBe(false);
  });
  it('設備の支援は作戦の中身で変わり、1回だけ。それだけでは勝たない', () => {
    expect(bossSupportFor('stage01', [])).toBeNull();
    const sup = bossSupportFor('stage01', ['m_friz'])!;
    expect(sup.nodes).toEqual(['store']);
    const s0 = startBattle('stage01', 'final', ['friz'], { foresight: true });
    const s1 = applySupport(s0, sup);
    expect(s1.obj!.nodes!.find((n) => n.id === 'store')!.work).toBe(1);
    expect(applySupport(s1, sup).obj!.nodes!.find((n) => n.id === 'store')!.work).toBe(1);
    for (const st of ['stage02', 'stage03']) {
      const full = bossSupportFor(st, st === 'stage02' ? ['m_aqua', 'm_gear'] : ['m_ener', 'b_batt'])!;
      const b = applySupport(startBattle(st, 'final', ['aqua'], { foresight: true }), full);
      expect(b.result).toBeNull();
      expect(b.obj!.meter!).toBeLessThan(b.obj!.goal ?? 100);
    }
    expect(bossSupportFor('stage02', ['m_agri'])).toBeNull();
  });
});

import { CASES, caseOutcome, decisionBlock, judgeQuality, type Decision } from '../../src/core/v5/research51';
import { ROUND_MAP } from '../../src/core/v5/research';
describe('投資 v5.1：相反する情報・幅の予想・判断の質と損益を分ける', () => {
  it('各ケースは その回に投資できる事業で、売上側と費用側の情報があり、うわさ・意見もまじる', () => {
    for (const c of CASES) {
      expect(ROUND_MAP[c.round].models).toContain(c.model);
      expect(c.cards.some((x) => x.side === 'sales')).toBe(true);
      expect(c.cards.some((x) => x.side === 'cost')).toBe(true);
      expect(c.cards.some((x) => x.type === 'rumor' || x.type === 'opinion')).toBe(true);
      expect(c.unknowns.some((u) => u.key) && c.unknowns.some((u) => !u.key)).toBe(true);
    }
  });
  it('よい知らせがあっても下がる例（予想外）と、心配な知らせがあっても上がる例がある', () => {
    const pcts = CASES.map(caseOutcome).filter(Boolean).map((o) => o!.pct);
    expect(pcts.some((p) => p < 0)).toBe(true);
    expect(pcts.some((p) => p > 0)).toBe(true);
  });
  const c = CASES[0];
  const good: Decision = { tags: Object.fromEntries(c.cards.map((x) => [x.id, x.type])), sales: 'c1_freeze', cost: 'c1_power', unknowns: ['u_how_many'], range: [-15, 10], amount: 'part', reason: 'cost' };
  it('判断の質は結果を使わずに決まる。根拠・両面・不明点・幅・金額', () => {
    expect(decisionBlock(c, good)).toBeNull();
    expect(judgeQuality(c, good).every((q) => q.ok)).toBe(true);
    const poor: Decision = { ...good, sales: 'c1_rumor', cost: '', noCost: true, unknowns: ['u_color'], range: [20, 20], amount: 'more', reason: 'rumor' };
    const q = judgeQuality(c, poor);
    expect(q.filter((x) => !x.ok).map((x) => x.id).sort()).toEqual(['amount', 'both', 'range', 'solid', 'unknown']);
  });
  it('投資しない・一部だけも「よい判断」になりうる', () => {
    expect(judgeQuality(c, { ...good, amount: 'none' }).find((q) => q.id === 'amount')!.ok).toBe(true);
  });
  it('カードを分けずに記録はできない', () => {
    expect(decisionBlock(c, { ...good, tags: {} })).toMatch(/分けて/);
  });
});

import { regionNote } from '../../src/core/v5/note51';
import { makeAttempt, pushAttempt, type Attempt } from '../../src/core/v5/attempts';
import { emptyV5 } from '../../src/core/v5/state';
describe('学習ノート v5.1', () => {
  it('最初の考え・根拠・変えたこと・結果・別の日・自力/ヒントを、保存された試行からつくる', () => {
    const v = emptyV5();
    const list: Attempt[] = v.attempts;
    const add = (x: Omit<Attempt, 'attemptId' | 'changeDiff' | 'at'>) => pushAttempt(list, makeAttempt(list, x));
    add({ kind: 'region', scenarioId: 'stage01', planIds: ['f_expand'], evidenceIds: ['d_farm'], predictedValue: 80, actualMetrics: { value: 48 }, hintLevel: 0 });
    add({ kind: 'region', scenarioId: 'stage01', planIds: ['f_expand', 'm_friz'], evidenceIds: ['d_cold'], predictedValue: 70, actualMetrics: { value: 82 }, hintLevel: 2 });
    add({ kind: 'transfer', scenarioId: 'stage01@truck-broken', planIds: ['f_expand', 'm_friz'], evidenceIds: [], predictedValue: 75, actualMetrics: { value: 72 }, hintLevel: 0 });
    add({ kind: 'transfer', scenarioId: 'stage01@truck-broken', planIds: ['f_expand', 'm_friz', 'd_truck'], evidenceIds: [], actualMetrics: { value: 80 }, hintLevel: 0 });
    v.quests.stage01 = { phase: 6, talked: [], found: [], settled: [], arrows: [], plan: [], runs: [], passed: true, advanced: [], discoveries: [], hypo: 'truck' };
    const n = regionNote({ v5: v } as never, 'stage01')!;
    expect(n.firstIdea).toBe('トラックが足りない');
    expect(n.evidence.length).toBe(2);
    expect(n.changes[0]).toMatch(/を足した/);
    expect(n.result).toEqual({ value: 82, passed: true });
    expect(n.transfer!.same).toBe(72);
    expect(n.transfer!.after).toBe(80);
    expect(n.help).toEqual({ maxHint: 2, selfRuns: 3, supportedRuns: 1 });
    expect(regionNote({ v5: v } as never, 'stage02')).toBeNull();
  });
});

describe('セーブの互換 v5.1', () => {
  it('新しいセーブは v5.1（旧ボードの鍵なし）。v5.1 より前のセーブは読みこむと legacy になり、記録は消えない', async () => {
    const { newSave, sanitize } = await import('../../src/core/save');
    const { oldBoardsAllowed } = await import('../../src/core/region');
    const fresh = sanitize(JSON.parse(JSON.stringify(newSave())))!;
    expect(fresh.v5?.ver).toBe(51);
    expect(oldBoardsAllowed(fresh)).toBe(false);
    const old = JSON.parse(JSON.stringify(newSave()));
    delete old.v5;
    const a = sanitize(old)!;
    expect(a.v5).toBeUndefined();
    expect(oldBoardsAllowed(a)).toBe(true);
    const v5old = JSON.parse(JSON.stringify(newSave()));
    v5old.v5.ver = undefined;
    v5old.v5.research = [];
    const b = sanitize(v5old)!;
    expect(b.v5).toBeTruthy();
    expect(oldBoardsAllowed(b)).toBe(true);
  });
});

describe('v5.1 の新しい画面は重ねて開く（地図の上）', () => {
  it('グラントルのつる（vines51）は overlay として開く', async () => {
    const { openScreen } = await import('../../src/core/engine');
    const { store } = await import('../../src/core/store');
    openScreen('vines51', { stage: 'stage01' });
    expect(store.get().ui.overlay).toBe('vines51');
  });
});
