// v6 final (2026-12-12): several Miramon on one cause (pack v6final design/MULTI_PUZZLE.md + content/HELPER_RULES.json).
// Each cause = 1 main slot (the v6 plan cards, residents included) + up to 2 helpers. A region has 2 helper chips in total
// (action chips, separate from the money budget), so at most 5 Miramon work in one plan. A helper only fits a cause in
// HELPER_RULES (what it can really do there), adds a small capped effect, and never waives the cap (safety conditions of water,
// food, medicine and disaster stay). Evolution (form ≥ 2) makes a helper skilled (+1, capped). A Mira-Link works only when it is
// unlocked, both Miramon are on the same cause, the main slot is filled (the facility exists) and the pair fits that cause;
// one link bonus per cause at most (no double counting). Every region stays solvable without helpers and without links.
// Pure functions (tests/unit/v6-multi.test.ts).
import helperJson from '../../data/v6/helpers.json' with { type: 'json' };
import linksJson from '../../data/links.json' with { type: 'json' };
import { MODEL, simulate, type Option, type SimResult, type StageKey } from './sim';

type Val = number | number[];
interface HelperRule { slot: string; helpers: { monster: string; effect: Val }[]; cap: Val }
export const HELPERS = helperJson as unknown as Record<StageKey, HelperRule[]>;
export const LINK_RECIPES = (linksJson as { recipes: { id: string; monsters: string[]; name: string }[] }).recipes;

/** helper chips per region (all causes together) and per cause */
export const CHIPS = 2;
export const PER_CAUSE = 2;

export type Helpers = Record<string, string[]>;
export interface Ctx { owned: string[]; forms?: Record<string, number>; links?: string[] }
export interface Contribution { kind: 'helper' | 'evo' | 'link'; slot: string; who: string; want: Val; got: Val; capped: boolean }

/** extra for a skilled (evolved) helper or a working link: +1 on the main effect (vector stages: the time / kind that matters) */
const BONUS: Partial<Record<StageKey, number[]>> = { s3: [0, 0, 1, 0], s8: [1, 0] };
const bonusOf = (k: StageKey, v: Val): Val => (Array.isArray(v) ? (BONUS[k] ?? v.map((_, i) => (i === 0 ? 1 : 0))) : 1);

export const ruleOf = (k: StageKey, slot: string) => HELPERS[k].find((r) => r.slot === slot);
export function helperEffect(k: StageKey, slot: string, monster: string): Val | null {
  return ruleOf(k, slot)?.helpers.find((h) => h.monster === monster)?.effect ?? null;
}
/** causes where this Miramon can help */
export const helpSlots = (k: StageKey, monster: string) => HELPERS[k].filter((r) => r.helpers.some((h) => h.monster === monster)).map((r) => r.slot);

function addCapped(v: Val, w: Val, cap: Val): Val {
  if (Array.isArray(v)) {
    const ww = Array.isArray(w) ? w : [w];
    const cc = Array.isArray(cap) ? cap : [cap];
    return v.map((a, i) => Math.max(a, Math.min(cc[i] ?? a, a + (ww[i] ?? 0))));
  }
  return Math.max(v, Math.min(cap as number, v + (w as number)));
}
const diff = (a: Val, b: Val): Val => (Array.isArray(a) ? a.map((x, i) => x - ((b as number[])[i] ?? 0)) : (a as number) - (b as number));
const sum = (v: Val) => (Array.isArray(v) ? v.reduce((a, b) => a + b, 0) : v);
const eq = (a: Val, b: Val) => JSON.stringify(a) === JSON.stringify(b);

export interface HelperCheck { total: number; over: boolean; crowded: string[]; dup: string[]; unowned: string[]; misfit: string[]; ok: boolean; team: string[] }
/** Rules of the helper slots (independent of success). */
export function checkHelpers(k: StageKey, placed: Record<string, string | undefined>, helpers: Helpers, owned: string[]): HelperCheck {
  const slots = MODEL[k].slots;
  const mains = slots.map((s) => s.options.find((o) => o.id === placed[s.id])?.monster).filter((m): m is string => !!m && m !== 'resident');
  const hs = slots.flatMap((s) => helpers[s.id] ?? []);
  const team = [...mains, ...hs];
  const dup = [...new Set(team.filter((m, i) => team.indexOf(m) !== i))];
  const unowned = [...new Set(team.filter((m) => !owned.includes(m)))];
  const crowded = slots.filter((s) => (helpers[s.id] ?? []).length > PER_CAUSE).map((s) => s.id);
  const misfit = slots.flatMap((s) => (helpers[s.id] ?? []).filter((m) => helperEffect(k, s.id, m) === null).map((m) => `${s.id}:${m}`));
  const over = hs.length > CHIPS;
  return { total: hs.length, over, crowded, dup, unowned, misfit, ok: !over && !crowded.length && !dup.length && !unowned.length && !misfit.length, team };
}

export interface LinkInfo { id: string; name: string; monsters: string[]; state: 'active' | 'locked' | 'nomain' | 'used'; why: string }
/** Links of the pair(s) standing on this cause (shown on the card: active / not unlocked / no facility / already counted). */
export function linksOn(k: StageKey, slot: string, placed: Record<string, string | undefined>, helpers: Helpers, ctx: Ctx): LinkInfo[] {
  const s = MODEL[k].slots.find((x) => x.id === slot);
  if (!s) return [];
  const main = s.options.find((o) => o.id === placed[slot]);
  const here = [main?.monster, ...(helpers[slot] ?? [])].filter((m): m is string => !!m && m !== 'resident');
  const out: LinkInfo[] = [];
  let used = false;
  for (const l of LINK_RECIPES) {
    if (!l.monsters.every((m) => here.includes(m))) continue;
    if (!(ctx.links ?? []).includes(l.id)) { out.push({ id: l.id, name: l.name, monsters: l.monsters, state: 'locked', why: 'まだ解放していないミラリンク（研究所で解放できる）' }); continue; }
    if (!main) { out.push({ id: l.id, name: l.name, monsters: l.monsters, state: 'nomain', why: 'この原因の設備（主担当）が決まっていない' }); continue; }
    if (used) { out.push({ id: l.id, name: l.name, monsters: l.monsters, state: 'used', why: '1つの原因で効くミラリンクは1つまで' }); continue; }
    used = true;
    out.push({ id: l.id, name: l.name, monsters: l.monsters, state: 'active', why: `${l.name}で、この原因の働きが少し上がる（上限あり）` });
  }
  return out;
}

/** Main options + helpers/evolution/links → amended options, with what each contribution really added (after the cap). */
export function amend(k: StageKey, placed: Record<string, string | undefined>, helpers: Helpers, ctx: Ctx): { options: Option[]; contribs: Contribution[] } {
  const contribs: Contribution[] = [];
  const options = MODEL[k].slots.map((s) => s.options.find((o) => o.id === placed[s.id])).filter((o): o is Option => !!o);
  const out = options.map((o) => ({ ...o, value: Array.isArray(o.value) ? [...o.value] : o.value }));
  MODEL[k].slots.forEach((s) => {
    const opt = out.find((o) => s.options.some((x) => x.id === o.id));
    const rule = ruleOf(k, s.id);
    if (!opt || !rule) return;
    const push = (kind: Contribution['kind'], who: string, w: Val) => {
      const before = opt.value;
      opt.value = addCapped(before, w, rule.cap);
      const got = diff(opt.value, before);
      contribs.push({ kind, slot: s.id, who, want: w, got, capped: !eq(got, w) });
    };
    for (const m of helpers[s.id] ?? []) {
      const e = helperEffect(k, s.id, m);
      if (e === null) continue;
      push('helper', m, e);
      if ((ctx.forms?.[m] ?? 1) >= 2) push('evo', m, bonusOf(k, e));
    }
    const link = linksOn(k, s.id, placed, helpers, ctx).find((l) => l.state === 'active');
    if (link) push('link', link.id, bonusOf(k, opt.value));
  });
  return { options: out, contribs };
}

export interface MultiResult extends SimResult { contribs: Contribution[]; helpers: HelperCheck; added: number }
/** Run a plan with helpers (null when the main slots are not complete or a rule is broken: nothing is lost either way). */
export function runMulti(k: StageKey, placed: Record<string, string | undefined>, helpers: Helpers, ctx: Ctx, variant = false): MultiResult | null {
  if (MODEL[k].slots.some((s) => !s.options.some((o) => o.id === placed[s.id]))) return null;
  const hc = checkHelpers(k, placed, helpers, ctx.owned);
  if (!hc.ok) return null;
  const { options, contribs } = amend(k, placed, helpers, ctx);
  const r = simulate(k, options, variant);
  return { ...r, team: hc.team, contribs, helpers: hc, added: contribs.reduce((a, c) => a + sum(c.got), 0) };
}

/** All plans (main × helper sets within the chips) — for tests and the "there is more than one way" count. */
export function multiPlans(k: StageKey, ctx: Ctx, opts: { links?: boolean } = {}): { placed: Record<string, string>; helpers: Helpers; success: boolean }[] {
  const slots = MODEL[k].slots;
  const mains = slots.reduce<Option[][]>((acc, s) => acc.flatMap((c) => s.options.filter((o) => o.monster === 'resident' || ctx.owned.includes(o.monster)).map((o) => [...c, o])), [[]]);
  const cand = slots.map((s) => (ruleOf(k, s.id)?.helpers ?? []).map((h) => h.monster).filter((m) => ctx.owned.includes(m)));
  const sets: Helpers[] = [{}];
  // up to 2 helpers in total: none, one, or two (same cause or two causes)
  slots.forEach((s, i) => cand[i].forEach((m) => sets.push({ [s.id]: [m] })));
  slots.forEach((s, i) => cand[i].forEach((a, ai) => {
    cand[i].slice(ai + 1).forEach((b) => sets.push({ [s.id]: [a, b] }));
    slots.slice(i + 1).forEach((t, j) => cand[i + 1 + j].forEach((b) => sets.push({ [s.id]: [a], [t.id]: [b] })));
  }));
  const c2 = opts.links === false ? { ...ctx, links: [] } : ctx;
  const out: { placed: Record<string, string>; helpers: Helpers; success: boolean }[] = [];
  for (const m of mains) {
    const placed = Object.fromEntries(slots.map((s, i) => [s.id, m[i].id]));
    for (const h of sets) {
      const r = runMulti(k, placed, h, c2);
      if (r) out.push({ placed, helpers: h, success: r.success });
    }
  }
  return out;
}
