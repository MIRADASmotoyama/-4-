// Stage 01 (Greenland) food-supply simulation. Pure functions, no UI.
// Numbers come from data/stage01.json (fictional educational model).
import stage01 from '../../data/stage01.json';

export type Slot = 'water' | 'farm' | 'storage' | 'delivery';
export const SLOTS: Slot[] = ['water', 'farm', 'storage', 'delivery'];

export interface SlotOption {
  id: string;
  cost: number;
  ecoDelta: number;
  capacity?: number;
  boost?: number;
  retention?: number;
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

export function optionsFor(slot: Slot): SlotOption[] {
  return (stage01.slots as Record<Slot, SlotOption[]>)[slot];
}

export function findOption(slot: Slot, id: string | undefined): SlotOption | undefined {
  if (!id) return undefined;
  return optionsFor(slot).find((o) => o.id === id);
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

export function simulate(team: Team, techIds: string[] = []): SimResult {
  const b = stage01.base;
  const w = findOption('water', team.water);
  const f = findOption('farm', team.farm);
  const s = findOption('storage', team.storage);
  const d = findOption('delivery', team.delivery);
  const cards = STAGE01_TECH.filter((t) => techIds.includes(t.id));

  let cost = [w, f, s, d].reduce((a, o) => a + (o?.cost ?? 0), 0);
  let eco = [w, f, s, d].reduce((a, o) => a + (o?.ecoDelta ?? 0), 0);
  let waterCapacity = w?.capacity ?? b.waterCapacity;
  let farmBoost = f?.boost ?? 0;
  let retention = s?.retention ?? b.retention;
  let deliveryCapacity = d?.capacity ?? b.deliveryCapacity;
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
