// v4.1 (2026-12-07): Mira-Link tech cards on the stage 2/3 boards (MIRALINK_RULES_REVIEW.json).
// Pure rules. With no tech card selected the stage results are exactly the v4 results (regression fixture).
// A card works only when it is discovered, selected, its precondition holds and (exclusive groups) no other
// card of the same group is already applied. No card is ever required to succeed.
import type { S2Plan } from './stage02';
import type { S3Plan } from './stage03';

export type BoardTechStage = 'stage02' | 'stage03';
export interface BoardTech {
  id: string;
  stage: BoardTechStage;
  label: string;
  cost: number;
  /** precondition shown on the card */
  requires: string;
  /** what changes (shown on the card) */
  effect: string;
  /** why this is the effect of the technology (shown in the zukan / card) */
  why: string;
  exclusiveGroup?: string;
  // numbers
  leakCut?: number; // stage02: pipe leak rate −x (min 0)
  hydroPlus?: number; // stage03: +x per time block when hydro (aqua) is a generator
  shift?: number; // stage03: move x of evening use to daytime
  wasteCut?: number; // stage03: standby waste cut in the evening and at night (−x each)
}

export const BOARD_TECHS: BoardTech[] = [
  {
    id: 'link-tech', stage: 'stage02', label: 'IoTネットワーク', cost: 10, leakCut: 0.04, exclusiveGroup: 'leakMonitoring',
    requires: '水道管の修理を だれかに任せていること', effect: 'もれ −4%（0% より下にはならない）',
    why: '水道管にセンサーをつけて、水の流れや圧力の変化から もれを早く見つける。',
  },
  {
    id: 'dro-gear', stage: 'stage02', label: '設備点検', cost: 10, leakCut: 0.03, exclusiveGroup: 'leakMonitoring',
    requires: '水道管の修理を だれかに任せていること', effect: 'もれ −3%（0% より下にはならない）',
    why: 'ドローンで高い所や遠い所の管を見回り、こわれる前に直す。',
  },
  {
    id: 'aqua-ener', stage: 'stage03', label: '水力発電', cost: 10, hydroPlus: 10,
    requires: '発電に「水力（アクアモン）」を選んでいること', effect: '水力の発電 昼・夕方・夜 それぞれ +10',
    why: '水の流れを調整して、水車をむだなく回す。水力を選んだときだけ効果がある。',
  },
  {
    id: 'ener-tech', stage: 'stage03', label: 'スマートグリッド', cost: 10, shift: 10, wasteCut: 5,
    requires: '発電を1つ以上 選んでいること', effect: '夕方の使用 10 を昼へ移す＋夕方・夜のむだ −5',
    why: 'つくる量と使う量を時間ごとにデータで見て、電気があまる昼に使い方を移し、待機電力などのむだを減らす。全体を一律に減らす「省エネ計画」とはちがう。',
  },
];
export const BOARD_TECH_MAP: Record<string, BoardTech> = Object.fromEntries(BOARD_TECHS.map((t) => [t.id, t]));

/** Discovered Mira-Links that do NOT change this board, with the reason (shown under the cards). */
export const NOT_ON_BOARD: Record<BoardTechStage, { id: string; reason: string }[]> = {
  stage02: [
    { id: 'agri-aqua', reason: '水をためる量（貯水）の計算がこのボードにないため、今回は使わない。架空の水をふやさない。' },
    { id: 'agri-seed', reason: '畑で使う水の量（水需要）の計算がまだないため、第1〜3のボードでは使わない（ボス戦の連携技で活やく）。' },
  ],
  stage03: [],
};
/** Future links: shown in the zukan as "not used on stages 1–3". */
export const FUTURE_LINKS = ['cure-link', 'cure-logi', 'gear-tech', 'coin-tech'];

export type SkipReason = 'undiscovered' | 'otherStage' | 'requires' | 'exclusive' | 'unknown';
export interface TechResolution { applied: BoardTech[]; skipped: { id: string; reason: SkipReason }[]; cost: number }

const hasPipe = (p: Partial<S2Plan>) => !!p.pipe;
const hasHydro = (p: Partial<S3Plan>) => p.gen1 === 'aqua' || p.gen2 === 'aqua';
const hasGen = (p: Partial<S3Plan>) => !!p.gen1 || !!p.gen2;

/**
 * Which selected cards really work. `discovered` = save.techs (undefined = trust the selection, used by pure tests).
 * Order: selection order; inside an exclusive group only the first applied card counts.
 */
export function resolveTechs(stage: BoardTechStage, plan: Record<string, unknown>, selected: string[] = [], discovered?: string[]): TechResolution {
  const applied: BoardTech[] = [];
  const skipped: TechResolution['skipped'] = [];
  const groups = new Set<string>();
  for (const id of [...new Set(selected)]) {
    const t = BOARD_TECH_MAP[id];
    if (!t) { skipped.push({ id, reason: 'unknown' }); continue; }
    if (t.stage !== stage) { skipped.push({ id, reason: 'otherStage' }); continue; }
    if (discovered && !discovered.includes(id)) { skipped.push({ id, reason: 'undiscovered' }); continue; }
    const ok = stage === 'stage02' ? hasPipe(plan as Partial<S2Plan>) : t.hydroPlus ? hasHydro(plan as Partial<S3Plan>) : hasGen(plan as Partial<S3Plan>);
    if (!ok) { skipped.push({ id, reason: 'requires' }); continue; }
    if (t.exclusiveGroup && groups.has(t.exclusiveGroup)) { skipped.push({ id, reason: 'exclusive' }); continue; }
    if (t.exclusiveGroup) groups.add(t.exclusiveGroup);
    applied.push(t);
  }
  return { applied, skipped, cost: applied.reduce((a, t) => a + t.cost, 0) };
}

export const SKIP_TEXT: Record<SkipReason, string> = {
  undiscovered: 'まだ発見していない',
  otherStage: 'このボードでは使わない',
  requires: '前提がそろっていないので効果なし',
  exclusive: '同じ種類の技術は1つだけ（片方だけ効く）',
  unknown: '不明なカード',
};

/** Toggle in the UI: selecting a card removes the other card of the same exclusive group. */
export function toggleTech(selected: string[], id: string): string[] {
  if (selected.includes(id)) return selected.filter((x) => x !== id);
  const g = BOARD_TECH_MAP[id]?.exclusiveGroup;
  return [...selected.filter((x) => !g || BOARD_TECH_MAP[x]?.exclusiveGroup !== g), id];
}

/** Cards the player can see on this board (discovered + this stage). */
export const boardTechsFor = (stage: BoardTechStage, discovered: string[]) => BOARD_TECHS.filter((t) => t.stage === stage && discovered.includes(t.id));

const STAGE01_CARDS: Record<string, string> = { 'agri-aqua': '畑へ送れる水 +20', 'agri-tech': 'つくれる量 +10', 'ener-friz': '保存 95% 以上', 'friz-logi': '保存 +10%・運べる量 +10' };
/** Where a Mira-Link works on stages 1–3 (zukan). Future links are not forced onto the current boards. */
export function techScope(id: string): string {
  const parts: string[] = [];
  if (STAGE01_CARDS[id]) parts.push(`第1ステージのボード：${STAGE01_CARDS[id]}`);
  const b = BOARD_TECH_MAP[id];
  if (b) parts.push(`${b.stage === 'stage02' ? '第2' : '第3'}ステージのボード：${b.effect}（前提：${b.requires}）`);
  for (const st of ['stage02', 'stage03'] as const) { const n = NOT_ON_BOARD[st].find((x) => x.id === id); if (n) parts.push(`${st === 'stage02' ? '第2' : '第3'}ステージ：${n.reason}`); }
  if (FUTURE_LINKS.includes(id)) parts.push('第1〜3ステージのボードでは使わない（これからの地域で活やくする予定）');
  return `ボードでの効果：${parts.join('／') || 'なし'}。ボス戦の連携技はどのステージでも使える。`;
}
