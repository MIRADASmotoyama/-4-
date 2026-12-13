// Fictional learning-model investment (pack investment.json). Pure functions, unit tested.
// Rules: 3,000 seed once at stage01 clear; buy in 1,000 steps; price updates fire once on the first clear of stage02/03
// and apply only to lots that existed before the update; compound on the current value; sale realises the value
// (half-up rounding per lot); only investment cash (realised) can move to the adventure wallet.
// No real company names, logos or tickers are used anywhere in this module.
import inv from '../../data/pack/investment.json';
import { recordExperience } from '../v6/finance6';
import type { SaveData } from '../types';
import { v4, once, done, regionState, type Lot } from '../v4';

export const INVEST = inv;
export const NOTICE = inv.notice;
export const STEP = inv.purchaseStep;
export const SEED = inv.seedMoney;
export interface Model { id: string; name: string; monster: string; unlockStage: string; extraUnlock: string | null; description: string }
export const MODELS = inv.models as Model[];
export const MODEL_MAP = Object.fromEntries(MODELS.map((m) => [m.id, m])) as Record<string, Model>;
export interface Update { stage: string; model: string; pct: number; fictionalNews: string; quiz: { id: string; prompt: string; options: string[]; answerIndex: number; explanation: string; retry: boolean } }
export const UPDATES = inv.updates as Update[];

/** Half-up rounding to an integer amount of ミラ. */
export const roundHalfUp = (x: number) => Math.floor(x + 0.5 + 1e-9);

/** Is the model available to buy? (stage cleared + optional extra unlock: a tech id or "monster:formN") */
export function modelUnlocked(save: SaveData, m: Model): boolean {
  if (regionState(save, m.unlockStage as 'stage01') !== 'cleared') return false;
  if (!m.extraUnlock) return true;
  const [a, b] = m.extraUnlock.split(':');
  if (b?.startsWith('form')) return (save.monsters[a as 'aqua']?.form ?? 0) >= Number(b.slice(4));
  return save.techs.includes(m.extraUnlock);
}
export function extraUnlockLabel(m: Model): string {
  if (!m.extraUnlock) return '';
  const [a, b] = m.extraUnlock.split(':');
  if (b?.startsWith('form')) return `${a === 'aqua' ? 'アクアモン' : a === 'ener' ? 'エネルモン' : a}が進化すると選べる`;
  return `技術「${m.extraUnlock === 'agri-tech' ? 'スマート農業' : m.extraUnlock}」を発見すると選べる`;
}

/** Give the 3,000 seed money once (first stage01 clear). */
export function seedOnce(save: SaveData): boolean {
  if (!once(save, 'invest:seed')) return false;
  const s = v4(save).invest;
  s.cash += SEED;
  s.seeded = true;
  s.trades.push({ at: Date.now(), kind: 'seed', amount: SEED });
  return true;
}

export function lotValue(l: Lot) {
  return roundHalfUp(l.value);
}
export function holdingsValue(save: SaveData) {
  return (save.v4?.invest.lots ?? []).reduce((a, l) => a + lotValue(l), 0);
}

/** Buy `amount` (a multiple of 1,000) of a model from investment cash. Returns an error text or null. */
export function buy(save: SaveData, modelId: string, amount: number, stage: string): string | null {
  const m = MODEL_MAP[modelId];
  if (!m) return '事業が見つからない';
  if (!modelUnlocked(save, m)) return 'まだ選べない事業だよ';
  if (amount <= 0 || amount % STEP !== 0) return `${STEP.toLocaleString()}ミラ単位で選んでね`;
  const s = v4(save).invest;
  if (s.cash < amount) return '投資用のお金が足りないよ';
  s.cash -= amount;
  // one lot per 1,000 so lots can be sold one by one
  for (let i = 0; i < amount / STEP; i++) {
    s.lots.push({ id: `L${s.nextLot++}`, model: modelId, principal: STEP, value: STEP, acquiredStage: stage, boughtAt: Date.now(), history: [] });
  }
  s.trades.push({ at: Date.now(), kind: 'buy', model: modelId, amount });
  recordExperience(save, modelId); // v6: investmentExperience[domain] (kept after selling or a loss)
  return null;
}

/** Sell lots (by id) at the current value. Returns the cash received. */
export function sell(save: SaveData, lotIds: string[]): number {
  const s = v4(save).invest;
  let got = 0;
  for (const id of lotIds) {
    const i = s.lots.findIndex((l) => l.id === id);
    if (i < 0) continue;
    const l = s.lots[i];
    const v = lotValue(l);
    got += v;
    s.realized += v - l.principal;
    s.lots.splice(i, 1);
    s.trades.push({ at: Date.now(), kind: 'sell', model: l.model, amount: v });
  }
  s.cash += got;
  return got;
}

/** Move realised investment cash to the adventure wallet (and back). */
export function toWallet(save: SaveData, amount: number): boolean {
  const s = v4(save).invest;
  if (amount <= 0 || amount > s.cash) return false;
  s.cash -= amount;
  save.mira += amount;
  s.trades.push({ at: Date.now(), kind: 'toWallet', amount });
  return true;
}
export function fromWallet(save: SaveData, amount: number): boolean {
  const s = v4(save).invest;
  if (amount <= 0 || amount > save.mira) return false;
  save.mira -= amount;
  s.cash += amount;
  s.trades.push({ at: Date.now(), kind: 'fromWallet', amount });
  return true;
}

export interface AppliedUpdate extends Update { lots: number; before: number; after: number }
/**
 * Apply the price updates of a stage's FIRST clear, once. Only lots existing now are changed
 * (lots bought afterwards are never touched by this update). Returns the updates with the player's effect.
 */
export function applyStageUpdate(save: SaveData, stage: string): AppliedUpdate[] | null {
  if (!once(save, `invest:update:${stage}`)) return null;
  const s = v4(save).invest;
  const out: AppliedUpdate[] = [];
  for (const u of UPDATES.filter((x) => x.stage === stage)) {
    let before = 0, after = 0, n = 0;
    for (const l of s.lots.filter((x) => x.model === u.model)) {
      const b = l.value;
      l.value = l.value * (1 + u.pct / 100);
      l.history.push({ stage, pct: u.pct, before: b, after: l.value });
      before += b; after += l.value; n++;
    }
    out.push({ ...u, lots: n, before: roundHalfUp(before), after: roundHalfUp(after) });
  }
  return out;
}
export const updateDone = (save: SaveData, stage: string) => done(save, `invest:update:${stage}`);
export const updatesFor = (stage: string) => UPDATES.filter((u) => u.stage === stage);
