// v6: result simulation of the solution puzzle — a line-by-line port of design/v6-20261211/pack/model.py
// (the design model). Units: s1 マス（1マス＝10人分の食べ物・1日）, s2 水の単位, s3 時間帯ごとの電気, s4 ごみ（1日）,
// s5 箱, s6 予約, s7 世帯, s8 くらしの点（10点満点）. tests/unit/v6-sim.test.ts checks the same counts as VALIDATION.json.
import stagesJson from '../../data/v6/stages.json' with { type: 'json' };

export type StageKey = 's1' | 's2' | 's3' | 's4' | 's5' | 's6' | 's7' | 's8';
export interface Option { id: string; monster: string; cost: number; value: number | number[]; label: string }
export interface Slot { id: string; label: string; options: Option[] }
export interface StageModel { name: string; budget: number; slots: Slot[] }
export const MODEL = stagesJson as unknown as Record<StageKey, StageModel>;
export const STAGE_KEYS = Object.keys(MODEL) as StageKey[];
export const keyOf = (stageId: string) => (`s${Number(stageId.slice(-2))}`) as StageKey;

export interface SimResult { cost: number; metrics: Record<string, number | unknown>; success: boolean; valid: boolean; team: string[]; ok: boolean }

const num = (v: number | number[]) => (typeof v === 'number' ? v : 0);
const arr = (v: number | number[]) => (Array.isArray(v) ? v : [v, 0]);

/** acts: one option per slot (slot order). variant = the "other day" (transfer) condition. */
export function simulate(stage: StageKey, acts: Option[], variant = false): SimResult {
  const d = MODEL[stage];
  const x = acts.map((a) => a.value);
  const cost = acts.reduce((s, a) => s + a.cost, 0);
  let m: Record<string, number | unknown> = {};
  let ok = false;
  if (stage === 's1') {
    const made = 8 + num(x[0]); const stored = Math.max(0, made - (2 - num(x[1]))); const sent = Math.min(stored, 5 + num(x[2]) - (variant ? 1 : 0));
    m = { made, stored, sent }; ok = sent >= 8;
  } else if (stage === 's2') {
    let safe = (variant ? 3 : 4) + Math.min(8, 2 + num(x[0])); safe = Math.max(0, safe - (3 - num(x[1])));
    const reuse = Math.min(num(x[2]), Math.floor(Math.max(0, safe - 4) / 2)); const homes = Math.min(4, safe); const nonhome = Math.min(5, Math.max(0, safe - homes) + reuse);
    m = { safe_delivered: safe, homes, nonhome, total: homes + nonhome }; ok = homes === 4 && homes + nonhome >= 8;
  } else if (stage === 's3') {
    const gen = (x[0] as number[]).map((v) => 4 + v); const dem = [5, 6, 6, 4]; const shift = num(x[2]); dem[1] += shift; dem[2] -= shift;
    let stock = 0; const shortages: number[] = []; const hosp: number[] = []; const log: { generation: number; demand: number; stored: number; shortage: number }[] = [];
    if (variant) gen[1] = Math.max(0, gen[1] - 1);
    gen.forEach((g, i) => {
      const need = dem[i]; const discharge = Math.min(stock, Math.max(0, need - g)); stock -= discharge; const delivered = Math.min(need, g + discharge);
      stock = Math.min(num(x[1]), stock + Math.max(0, g - need)); shortages.push(need - delivered); hosp.push(Math.max(0, 2 - delivered));
      log.push({ generation: g, demand: need, stored: stock, shortage: need - delivered });
    });
    const sh = shortages.reduce((a, b) => a + b, 0); const hs = hosp.reduce((a, b) => a + b, 0);
    m = { periods: log, shortage: sh, hospital_shortage: hs }; ok = sh <= 1 && hs === 0;
  } else if (stage === 's4') {
    const generated = 10 - num(x[0]) + (variant ? 1 : 0); const recovered = Math.min(generated, num(x[1]), num(x[2]));
    m = { generated, processed: recovered, remaining: generated - recovered }; ok = generated - recovered <= 2;
  } else if (stage === 's5') {
    const made = num(x[0]); const inspected = Math.min(made, num(x[1]) - (variant ? 1 : 0)); const shipped = Math.min(inspected, num(x[2]) - (variant ? 1 : 0));
    m = { made, inspected, shipped }; ok = shipped >= 8;
  } else if (stage === 's6') {
    const remote = Math.min(6, num(x[0]) - (variant ? 1 : 0)); const onsite = Math.min(4, num(x[1])); const supported = Math.min(remote + onsite, num(x[2])); const onsiteSupported = Math.min(onsite, supported);
    m = { remote, onsite: onsiteSupported, supported }; ok = onsiteSupported === 4 && supported >= 8;
  } else if (stage === 's7') {
    const safeRoutes = num(x[0]) - (variant ? 2 : 0); const moved = Math.min(10, safeRoutes, num(x[1])); const supported = Math.min(moved, num(x[2]));
    m = { evacuated: moved, supported }; ok = moved === 10 && supported === 10;
  } else {
    const food = 6 + arr(x[0])[0]; const water = 6 + arr(x[1])[0]; const power = 7 + num(x[2]) - arr(x[0])[1] - arr(x[1])[1] - (variant ? 1 : 0);
    m = { food, water, power }; ok = Math.min(food, water, power) >= 8;
  }
  const team = acts.map((a) => a.monster).filter((t) => t !== 'resident');
  const valid = team.length === new Set(team).size && cost <= d.budget;
  return { cost, metrics: m, success: valid && ok, valid, team, ok };
}

/** All option combinations (one per slot). */
export function combos(stage: StageKey): Option[][] {
  return MODEL[stage].slots.reduce<Option[][]>((acc, s) => acc.flatMap((c) => s.options.map((o) => [...c, o])), [[]]);
}
