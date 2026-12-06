// Stage 01 (Greenland) food-supply simulation. Pure functions, no UI.
// Numbers come from data/stage01.json (fictional educational model).
import stage01 from '../../data/stage01.json';
import { evoOptions } from './evojobs';

export type Slot = 'water' | 'farm' | 'storage' | 'delivery';
export const SLOTS: Slot[] = ['water', 'farm', 'storage', 'delivery'];

export interface SlotOption {
  id: string;
  cost: number;
  ecoDelta: number;
  capacity?: number;
  boost?: number;
  retention?: number;
  evo?: boolean;
}

export interface TechCard {
  id: string; // link recipe id
  cost: number;
  ecoDelta: number;
  waterPlus?: number;
  boostPlus?: number;
  retentionMin?: number;
  retentionPlus?: number;
  deliveryPlus?: number;
  label: string;
}

/** Technology cards discovered via Mira-Link that can optionally be added to the project. */
export const STAGE01_TECH: TechCard[] = [
  { id: 'agri-aqua', label: 'かんがい（灌漑）', cost: 10, ecoDelta: 0, waterPlus: 20 },
  { id: 'agri-tech', label: 'スマート農業', cost: 10, ecoDelta: 2, boostPlus: 10 },
  { id: 'ener-friz', label: '冷蔵・冷凍設備', cost: 15, ecoDelta: -1, retentionMin: 0.95 },
  { id: 'friz-logi', label: 'コールドチェーン', cost: 10, ecoDelta: 0, retentionPlus: 0.1, deliveryPlus: 10 },
];

export type Team = Partial<Record<Slot, string>>;

export interface SimResult {
  cost: number;
  budget: number;
  waterCapacity: number;
  farmBoost: number;
  production: number;
  retention: number;
  preserved: number;
  deliveryCapacity: number;
  delivered: number;
  environment: number;
  success: boolean;
  overBudget: boolean;
  /** ordered hint keys, most important first */
  hints: Hint[];
}

export interface Hint {
  key: 'budget' | 'water' | 'farm' | 'storage' | 'delivery' | 'environment';
  loss: number;
  text: string;
}

export const STAGE01 = stage01;

/** Options for a slot. withEvo adds the jobs that evolution unlocks (evolution-jobs.json; the UI locks them until the monster evolves). */
export function optionsFor(slot: Slot, withEvo = false): SlotOption[] {
  const base = (stage01.slots as Record<Slot, SlotOption[]>)[slot];
  return withEvo ? [...base, ...evoOptions<SlotOption>('stage01', slot)] : base;
}

export function findOption(slot: Slot, id: string | undefined): SlotOption | undefined {
  if (!id) return undefined;
  return optionsFor(slot, true).find((o) => o.id === id);
}

/** Residents' help / existing equipment (no Miramon needed). Weaker or more expensive than a Miramon. */
export const isLocal = (id: string | undefined) => !!id && id.startsWith('local_');
export const LOCAL_INFO = (stage01 as unknown as { local: Record<string, { label: string; who: string }> }).local;
export const localLabel = (id: string) => LOCAL_INFO[id]?.label ?? id;

/** Level / evolution of each placed monster (levels change the numbers; data: stage01.json levelGrowth). */
export type Growth = Partial<Record<string, { level: number; form: number }>>;
const LG = (stage01 as unknown as { levelGrowth: { perLevel: Record<string, number>; form: Record<string, Record<string, number>>; maxLevel: number } }).levelGrowth;
/** Bonus a monster gets in its slot from level and form (0 for residents' help). */
export function growthBonus(kind: 'capacity' | 'boost' | 'retention', id: string | undefined, g?: Growth): number {
  if (!id || isLocal(id) || !g?.[id]) return 0;
  const { level, form } = g[id]!;
  const lv = Math.max(0, Math.min(LG.maxLevel, level) - 1);
  const v = lv * (LG.perLevel[kind] ?? 0) + (LG.form[String(form)]?.[kind] ?? 0);
  return kind === 'retention' ? Math.round(v * 100) / 100 : v;
}

/** Which slot(s) a monster can be placed into. */
export function slotsForMonster(id: string): Slot[] {
  return SLOTS.filter((s) => optionsFor(s).some((o) => o.id === id));
}

/** Convert an unordered list of monster ids to a team (first matching free slot). */
export function teamFromList(ids: string[]): Team {
  const team: Team = {};
  for (const id of ids) {
    const slot = slotsForMonster(id).find((s) => !team[s]);
    if (slot) team[slot] = id;
  }
  return team;
}

export function simulate(team: Team, techIds: string[] = [], growth?: Growth): SimResult {
  const b = stage01.base;
  const w = findOption('water', team.water);
  const f = findOption('farm', team.farm);
  const s = findOption('storage', team.storage);
  const d = findOption('delivery', team.delivery);
  const cards = STAGE01_TECH.filter((t) => techIds.includes(t.id));

  let cost = [w, f, s, d].reduce((a, o) => a + (o?.cost ?? 0), 0);
  let eco = [w, f, s, d].reduce((a, o) => a + (o?.ecoDelta ?? 0), 0);
  let waterCapacity = w?.capacity !== undefined ? w.capacity + growthBonus('capacity', team.water, growth) : b.waterCapacity;
  let farmBoost = f?.boost !== undefined ? f.boost + growthBonus('boost', team.farm, growth) : 0;
  let retention = s?.retention !== undefined ? Math.min(1, s.retention + growthBonus('retention', team.storage, growth)) : b.retention;
  let deliveryCapacity = d?.capacity !== undefined ? d.capacity + growthBonus('capacity', team.delivery, growth) : b.deliveryCapacity;
  for (const c of cards) {
    cost += c.cost;
    eco += c.ecoDelta;
    waterCapacity += c.waterPlus ?? 0;
    farmBoost += c.boostPlus ?? 0;
    if (c.retentionMin) retention = Math.max(retention, c.retentionMin);
    if (c.retentionPlus) retention = Math.min(1, retention + c.retentionPlus);
    deliveryCapacity += c.deliveryPlus ?? 0;
  }
  retention = Math.round(retention * 100) / 100;

  const production = Math.min(waterCapacity, b.farmCapacity + farmBoost);
  const preserved = Math.floor(production * retention);
  const delivered = Math.min(preserved, deliveryCapacity, stage01.population);
  const environment = Math.max(0, Math.min(100, b.environment + eco));
  const overBudget = cost > stage01.budget;
  const success = !overBudget && delivered >= stage01.targets.delivered && environment >= stage01.targets.environment;

  const hints: Hint[] = [];
  if (overBudget) hints.push({ key: 'budget', loss: cost - stage01.budget, text: `予算を ${cost - stage01.budget} ミラ オーバーしているよ。コストの低いミラモンや、本当に必要な技術だけにしぼってみよう。` });
  const farmPotential = b.farmCapacity + farmBoost;
  if (waterCapacity < farmPotential) hints.push({ key: 'water', loss: farmPotential - waterCapacity, text: `水が足りなくて、畑が力を出し切れていないよ（水源 ${waterCapacity} ／ 畑 ${farmPotential}）。水を確保できるミラモンはいるかな？` });
  if (farmPotential < stage01.targets.delivered && farmPotential <= waterCapacity) hints.push({ key: 'farm', loss: stage01.targets.delivered - farmPotential, text: `畑でつくれる量が ${farmPotential} 人分だけ。作物を育てる力をもつミラモンを農場に置いてみよう。` });
  if (retention < 1 && production - preserved > 0) hints.push({ key: 'storage', loss: production - preserved, text: `保管中に ${production - preserved} 人分が傷んでしまったよ。冷やして守る力が役に立つかも。` });
  if (deliveryCapacity < preserved && deliveryCapacity < stage01.population) hints.push({ key: 'delivery', loss: Math.min(preserved, stage01.population) - deliveryCapacity, text: `配送できるのは ${deliveryCapacity} 人分まで。運ぶ力をもつミラモンを配送センターに。` });
  if (environment < stage01.targets.environment) hints.push({ key: 'environment', loss: stage01.targets.environment - environment, text: `環境指標が ${environment}。自然への負担が少ない組み合わせを考えよう。` });
  hints.sort((a, b2) => (a.key === 'budget' ? -1 : b2.key === 'budget' ? 1 : b2.loss - a.loss));

  return {
    cost, budget: stage01.budget, waterCapacity, farmBoost, production, retention, preserved,
    deliveryCapacity, delivered, environment, success, overBudget, hints,
  };
}

// ------------------------------------------------------------------ before / after comparison (result screen)
export interface CompareRow { label: string; before: number; after: number; unit: string; goal: string; good: boolean }
export interface Comparison { rows: CompareRow[]; improved: string[]; remaining: string[]; why: string; life: string }
const STEP_LABEL = { water: '水', farm: '生産', storage: '保存', delivery: '配送' } as const;

/** Compare a plan's result with Greenland before the project (no Miramon placed). */
export function compareStage01(res: SimResult): Comparison {
  const base = simulate({});
  const t = stage01.targets;
  const rows: CompareRow[] = [
    { label: '届いた食料', before: base.delivered, after: res.delivered, unit: '人分', goal: `${t.delivered}人分以上`, good: res.delivered >= t.delivered },
    { label: '環境指標', before: base.environment, after: res.environment, unit: '', goal: `${t.environment}以上`, good: res.environment >= t.environment },
    { label: 'プロジェクト費用', before: 0, after: res.cost, unit: 'ミラ', goal: `${stage01.budget}ミラ以内`, good: !res.overBudget },
  ];
  const improved: string[] = [];
  if (res.waterCapacity > base.waterCapacity) improved.push(`水：畑へ送れる水 ${base.waterCapacity} → ${res.waterCapacity}`);
  if (res.production > base.production) improved.push(`生産：つくれる量 ${base.production} → ${res.production}人分`);
  if (res.retention > base.retention) improved.push(`保存：傷まずに残る割合 ${Math.round(base.retention * 100)}% → ${Math.round(res.retention * 100)}%`);
  if (res.deliveryCapacity > base.deliveryCapacity) improved.push(`配送：運べる量 ${base.deliveryCapacity} → ${res.deliveryCapacity}人分`);
  const remaining = res.hints.map((h) => h.text);
  if (res.success && res.production - res.preserved > 0) remaining.push(`まだ ${res.production - res.preserved}人分が保管中に傷んでいる（さらに冷やす工夫ができそう）。`);
  if (res.success && res.environment < base.environment) remaining.push(`自然への負担が少し増えた（環境 ${base.environment} → ${res.environment}）。`);
  const steps: [keyof typeof STEP_LABEL, number][] = [['water', res.waterCapacity], ['farm', res.production], ['storage', res.preserved], ['delivery', res.deliveryCapacity]];
  const min = steps.reduce((a, b) => (b[1] < a[1] ? b : a));
  const why = res.success
    ? `水・生産・保存・配送のどこか1つでも少ないと、届く量はそこで止まってしまう。4つの力をつないだから、${res.delivered}人分が届いたよ。`
    : `${failStory(res)}いちばん少なかった「${STEP_LABEL[min[0]]}」（${min[1]}）が、届く量を決めていたよ。`;
  const life = res.delivered >= t.delivered
    ? '市場の棚に野菜が並び、値上げの心配が小さくなった。家計や飲食店の負担も軽くなりそう。'
    : res.delivered > base.delivered ? '前より多く届くようになったけど、まだ食料が足りない家庭がある。' : '暮らしはまだ変わっていない。';
  return { rows, improved, remaining, why, life };
}

/** One sentence that says where the food got stuck (instead of just "failed"). */
export function failStory(res: SimResult): string {
  const goal = stage01.targets.delivered;
  if (res.overBudget) return 'よい計画だけど、予算が足りなかったよ。';
  if (res.waterCapacity < goal && res.waterCapacity < STAGE01.base.farmCapacity + res.farmBoost) return '畑はがんばったけれど、水が足りなくて作物が育ちきらなかったよ。';
  if (res.production < goal) return '水はあったけれど、畑でつくれる量が足りなかったよ。';
  if (res.preserved < goal) return '食料は十分に作れたけれど、保管しているあいだに傷んでしまったよ。';
  if (res.delivered < goal) return '食料は十分に作れたけれど、配送能力が足りなかったよ。';
  if (res.environment < stage01.targets.environment) return '食料は届いたけれど、自然への負担が大きすぎたよ。';
  return '';
}

/** Per-part check for the strategy board: is each part of the flow strong enough to reach the goal on its own? */
export interface PartCheck { slot: Slot; value: number; goal: number; ok: boolean; label: string }
export function partChecks(res: SimResult): PartCheck[] {
  const goal = stage01.targets.delivered;
  const farm = STAGE01.base.farmCapacity + res.farmBoost;
  return [
    { slot: 'water', value: res.waterCapacity, goal, ok: res.waterCapacity >= goal, label: `水 ${res.waterCapacity}` },
    { slot: 'farm', value: farm, goal, ok: farm >= goal, label: `生産 ${farm}` },
    { slot: 'storage', value: Math.round(res.retention * 100), goal: Math.ceil((goal / stage01.population) * 100), ok: Math.floor(Math.max(res.production, stage01.population) * res.retention) >= goal, label: `保存 ${Math.round(res.retention * 100)}%` },
    { slot: 'delivery', value: res.deliveryCapacity, goal, ok: res.deliveryCapacity >= goal, label: `配送 ${res.deliveryCapacity}` },
  ];
}
/** The part to improve first after a failure (first weak part along the flow), or null. */
export function weakSlot(res: SimResult): Slot | null {
  return partChecks(res).find((c) => !c.ok)?.slot ?? null;
}

export type Strategy = 'production' | 'water' | 'storage' | 'logistics' | 'cost' | 'tech';
export const STRATEGY_LABEL: Record<Strategy, string> = {
  production: '生産力重視', water: '水の確保重視', storage: '保存重視（食品ロスを減らす）', logistics: '物流重視', cost: '費用重視', tech: '技術重視',
};
/** Which kind of plan the player made (to explain that different strategies can all work). */
export function strategyOf(team: Team, techIds: string[], res: SimResult): Strategy {
  if (techIds.length >= 2) return 'tech';
  if (res.cost <= 85) return 'cost';
  const mon = (sl: Slot) => !!team[sl] && !isLocal(team[sl]);
  if (mon('storage') && !mon('water')) return 'storage';
  if (mon('delivery') && !mon('farm')) return 'logistics';
  if (mon('water') && !mon('farm')) return 'water';
  return 'production';
}
