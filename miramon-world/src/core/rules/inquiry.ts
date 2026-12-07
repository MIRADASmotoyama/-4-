// v4.1 (2026-12-07): deeper thinking on the 5-step board (review C). Pure data + rules, no UI.
// - problem: facts (resident voices + survey numbers) shown before the question; the answer is never shown first.
// - causes: each cause→effect link needs the evidence card that supports it; then compare a strong and a weak hypothesis.
// - assign: compare candidates (ability, cost, strength, limit) computed from the existing option numbers.
// - impact: predict residents / farmers / shops-industry first, then compare with the existing calculation + one alternative plan.
// - verify: before (no project) / after / goal / budget side by side. All numbers come from b5Simulate (the only source).
import { b5Options, b5Simulate, usedElsewhere, B5_SLOTS, type B5Plan, type B5Result, type B5Stage } from './board5';
import { STAGE03 } from './stage03';
import type { Growth } from './stage01';

export interface Fact { id: string; who: string; text: string; clue?: string }
export interface EvidenceCard { id: string; title: string; text: string; clue?: string }
export interface Hypothesis { text: string; strong: boolean; why: string }

const solar = STAGE03.gen.find((g) => g.id === 'ener')!.out;

/** Facts shown on the problem step. `clue` = the survey clue that unlocks the number (shown as 未調査 when missing). */
export const FACTS: Record<B5Stage, Fact[]> = {
  stage01: [
    { id: 'f_household', who: 'ウメおばあちゃん', text: '野菜が高くなって、買える量が減った。', clue: 'k_household' },
    { id: 'f_shelf', who: '市場の調査', text: '100人が暮らす地域なのに、48人分しか届いていない。', clue: 'e_shelf' },
    { id: 'f_price', who: '値札の記録', text: 'この1か月で仕入れ値が少しずつ上がっている。', clue: 'e_pricelog' },
  ],
  stage02: [
    { id: 'f_village', who: '村長のミナさん', text: '井戸がかれて、川の水はにごって飲めない。', clue: 'w_village' },
    { id: 'f_health', who: '浄水研究所のカイ', text: 'にごった水を飲んで体調をくずす人がいる。', clue: 'w_health' },
    { id: 'f_river', who: '川の調査', text: '川の水は 120 あるが、にごっている。古い水道管から半分もれている。', clue: 'w_river' },
  ],
  stage03: [
    { id: 'f_night', who: '町長のハナさん', text: '夕方に電気を使う人が多く、夜は明かりがつかない。', clue: 'v_night' },
    { id: 'f_plant', who: '発電所のタケダさん', text: '古い発電所は 40 しか発電できない。昼は電気があまる日もある。', clue: 'v_plant' },
    { id: 'f_demand', who: '町の電気の記録', text: `使う量：昼 ${STAGE03.demand.day}・夕方 ${STAGE03.demand.evening}・夜 ${STAGE03.demand.night}` },
  ],
};

/** Evidence cards for the cause step (index = chain index in board_lessons.json). */
export const EVIDENCE: Record<B5Stage, EvidenceCard[]> = {
  stage01: [
    { id: 'ev_water', title: '水源の能力 60', text: '水源から送れる水は 60人分の作物を育てる量だけ。', clue: 'e_water60' },
    { id: 'ev_farm', title: '生産設備の能力 60', text: '人手が足りず、今の畑では 60人分までしかつくれない。', clue: 'e_farm60' },
    { id: 'ev_keep', title: '保存率 80%', text: '倉庫で保管している間に、2割が傷んでしまう。', clue: 'e_retention' },
    { id: 'ev_truck', title: '配送能力 70', text: '今の配送車では 70人分までしか運べない。', clue: 'e_delivery70' },
  ],
  stage02: [
    { id: 'ev_muddy', title: 'にごった川', text: '川の水はにごっていて、そのままでは飲めない。', clue: 'w_village' },
    { id: 'ev_leak', title: '水道管のもれ', text: '古い水道管から、送った水の半分がもれている。', clue: 'w_river' },
    { id: 'ev_sick', title: '体調をくずす人', text: 'にごった水を飲んで、おなかをこわす人がいる。', clue: 'w_health' },
  ],
  stage03: [
    { id: 'ev_solar', title: '太陽光の記録', text: `太陽光の発電：昼 ${solar.day}・夕方 ${solar.evening}・夜 ${solar.night}。夜はつくれない。` },
    { id: 'ev_peak', title: '夕方の使用', text: '夕方に電気を使う人が多く、明かりが足りなくなる。', clue: 'v_night' },
    { id: 'ev_surplus', title: '昼のあまり', text: '昼は電気があまる日もあるのに、夜まで取っておけない。', clue: 'v_plant' },
  ],
};

/** Strong vs weak hypothesis (the weak one sounds possible but no evidence supports it). */
export const HYPOTHESES: Record<B5Stage, Hypothesis[]> = {
  stage01: [
    { text: '水・人手・保存・配送が少しずつ足りず、流れの途中で食料が減っている', strong: true, why: '水源60・生産60・保存80%・配送70 の調査の数字がそろって、48人分しか届かないことを説明できる。' },
    { text: '住民が前よりたくさん食べるようになったから足りない', strong: false, why: '食べる量が増えたという調査結果はない。届いている量そのものが 48人分に減っていることは説明できない。' },
  ],
  stage02: [
    { text: '川の水がにごっていて、さらに古い管から水がもれるので、安全な水が少ししか届かない', strong: true, why: '「にごった川」と「半分もれる管」の2つの証拠で、水の量と質の両方の問題を説明できる。' },
    { text: '川の水そのものが足りないから、水が届かない', strong: false, why: '川の水は 120 ある。量が足りないのではなく、にごり（質）ともれ（運ぶ途中）が問題。' },
  ],
  stage03: [
    { text: '昼にあまる電気をためられず、夕方・夜の使う量に発電が追いつかない', strong: true, why: '太陽光は夜 0、夕方の使用が多い、昼はあまる、という3つの記録で時間ごとのずれを説明できる。' },
    { text: '町の発電所がこわれていて、一日中まったく電気がない', strong: false, why: '昼は電気があまる日もある。一日中ないのではなく、時間帯によって足りない。' },
  ],
};

export type Who = 'residents' | 'farmers' | 'industry';
export const WHO_LABEL: Record<B5Stage, Record<Who, string>> = {
  stage01: { residents: '住民', farmers: '農家', industry: '市場（お店）' },
  stage02: { residents: '住民', farmers: '農家', industry: '水を使うお店・工場' },
  stage03: { residents: '家庭（夜の明かり）', farmers: '農場', industry: '冷蔵庫・お店（夕方）' },
};
export type Pred = 'ok' | 'short';
export const PRED_LABEL: Record<Pred, string> = { ok: '困りごとが解決しそう', short: 'まだ困りそう' };

/** The true outcome for each group, read from the existing calculation. */
export function impactTruth(stage: B5Stage, res: B5Result): Record<Who, Pred> {
  const m = (i: number): Pred => (res.meters[i]?.ok ? 'ok' : 'short');
  if (stage === 'stage01') return { residents: m(3), farmers: m(1), industry: m(3) };
  if (stage === 'stage02') return { residents: m(2), farmers: res.meters[2].value >= res.meters[2].goal + 10 ? 'ok' : 'short', industry: res.meters[0].ok && res.meters[2].ok ? 'ok' : 'short' };
  return { residents: m(2), farmers: m(0), industry: m(1) };
}

/** Why the group is / is not fine (cause → effect, short). Teaching point: one weak link breaks the flow. */
export function impactWhy(stage: B5Stage, res: B5Result, who: Who): string {
  const mm = res.meters;
  if (stage === 'stage01') {
    const [water, farm, keep, deliv] = mm;
    if (who === 'farmers') return farm.ok ? `水 ${water.value} とつくる力で ${farm.value}人分 つくれる。` : `水 ${water.value}・生産 ${farm.value}人分。${!water.ok ? '水が足りないと作物が育たない。' : 'つくる力がまだ足りない。'}`;
    if (farm.ok && !keep.ok) return `つくれても、保存が弱いと傷む（残るのは ${keep.value}人分）。水が届いても保存が弱ければ食料は傷む。`;
    if (keep.ok && !deliv.ok) return `傷まずに残っても、運べるのは ${deliv.value}人分。配送が足りないとお店に並ばない。`;
    return deliv.ok ? `お店まで ${deliv.value}人分 届く（目標 ${deliv.goal}）。` : `届くのは ${deliv.value}人分（目標 ${deliv.goal}）。いちばん弱いところで量が決まる。`;
  }
  if (stage === 'stage02') {
    const [clean, leak, deliv] = mm;
    if (who === 'industry') return clean.ok && deliv.ok ? `きれいな水 ${clean.value}、届く水 ${deliv.value}。お店や工場でも使える。` : `きれいな水 ${clean.value}・もれ ${leak.value}%。${!clean.ok ? 'きれいにする量が足りない。' : '運ぶ途中でもれている。'}`;
    if (who === 'farmers') return deliv.value >= deliv.goal + 10 ? `届く水 ${deliv.value}。生活の分（${deliv.goal}）より多いので畑にも回せる。` : `届く水 ${deliv.value}。生活の分（${deliv.goal}）でせいいっぱいで、畑には回しにくい。`;
    return deliv.ok ? `安全な水が ${deliv.value} 届く（目標 ${deliv.goal}）。` : `届く水 ${deliv.value}（目標 ${deliv.goal}）。${leak.ok ? '' : `もれ ${leak.value}% で、きれいにした水も途中でへる。`}`;
  }
  const [day, eve, night] = mm;
  const x = who === 'residents' ? night : who === 'farmers' ? day : eve;
  return x.ok ? `${x.label}の電気 ${x.value}／使う量 ${x.goal}。足りる。` : `${x.label}の電気 ${x.value}／使う量 ${x.goal}。${who === 'farmers' ? '発電を増やす必要がある。' : '昼のあまりをためる・使う時間をずらす工夫が必要。'}`;
}

export interface AltPlan { slot: string; slotLabel: string; from?: string; to?: string; plan: B5Plan; res: B5Result }
/**
 * One alternative plan to compare with: change a single slot to another owned option (or none when optional).
 * Prefers an alternative whose success differs; otherwise the one with the biggest cost difference.
 */
export function altPlan(stage: B5Stage, plan: B5Plan, techs: string[], owned: (id: string) => boolean, g?: Growth, discovered?: string[]): AltPlan | null {
  const base = b5Simulate(stage, plan, techs, g, discovered);
  let best: AltPlan | null = null;
  let bestScore = -1;
  for (const sl of B5_SLOTS[stage]) {
    const cands = b5Options(stage, sl.key, g).map((o) => o.id).filter((id) => id !== plan[sl.key] && (sl.kind === 'route' || !(id in MON) || owned(id)) && !usedElsewhere(stage, plan, sl.key, id));
    const tries: (string | undefined)[] = [...cands, ...(sl.optional && plan[sl.key] ? [undefined] : [])];
    for (const to of tries) {
      const p = { ...plan, [sl.key]: to };
      const r = b5Simulate(stage, p, techs, g, discovered);
      const score = (r.success !== base.success ? 1000 : 0) + Math.abs(r.cost - base.cost) + (r.overBudget ? -500 : 0);
      if (score > bestScore) { bestScore = score; best = { slot: sl.key, slotLabel: sl.label, from: plan[sl.key], to, plan: p, res: r }; }
    }
  }
  return best;
}
// monster ids (routes / local helpers are not monsters)
const MON: Record<string, true> = Object.fromEntries(['logi', 'aqua', 'agri', 'friz', 'gear', 'cure', 'ener', 'tech', 'link', 'dro', 'seed', 'coin'].map((x) => [x, true]));

export interface Compare { id: string; ability: string; cost: number; strength: string; limit: string }
/** Candidate comparison for one slot, from the option numbers only (no invented facts). */
export function compareOptions(stage: B5Stage, slot: string, g?: Growth): Compare[] {
  const opts = b5Options(stage, slot, g);
  if (!opts.length) return [];
  const minCost = Math.min(...opts.map((o) => o.cost));
  const maxCost = Math.max(...opts.map((o) => o.cost));
  const num = (s: string) => { const m = s.match(/(\d+)(?!.*\d)/); return m ? Number(m[1]) : NaN; };
  const lowerBetter = stage === 'stage02' && slot === 'pipe';
  const vals = opts.map((o) => num(o.effect));
  const best = lowerBetter ? Math.min(...vals.filter((v) => !isNaN(v))) : Math.max(...vals.filter((v) => !isNaN(v)));
  return opts.map((o, i) => {
    const v = vals[i];
    const strength = !isNaN(v) && v === best ? '効果がいちばん大きい' : o.cost === minCost ? '費用がいちばん安い' : o.local ? '地元の人に頼める' : '効果と費用のバランス';
    const limit = o.cost === maxCost && minCost !== maxCost ? '費用がいちばん高い' : !isNaN(v) && v !== best ? '効果は最大ではない' : o.evo ? '進化してから使える' : '予算の残りに注意';
    return { id: o.id, ability: o.effect, cost: o.cost, strength, limit };
  });
}

/** Verify table: before (no project) / after / goal for each meter + budget. */
export function verifyTable(stage: B5Stage, plan: B5Plan, techs: string[], g?: Growth, discovered?: string[]) {
  const empty: B5Plan = stage === 'stage02' ? { route: plan.route ?? 'B' } : {};
  const before = b5Simulate(stage, empty, [], g, discovered);
  const after = b5Simulate(stage, plan, techs, g, discovered);
  const rows = after.meters.map((m, i) => ({ label: m.label, unit: m.unit, before: before.meters[i]?.value ?? 0, after: m.value, goal: m.goal, ok: m.ok, lowerBetter: m.label === 'もれ' }));
  return { rows, cost: after.cost, budget: after.budget, overBudget: after.overBudget, success: after.success };
}

// ---- mid-way save of the board (question position, plan, predictions); restored when the board is opened again
export interface BoardProgress { step: number; slotIdx: number; plan: B5Plan; techs: string[]; links: number[]; evidence: Record<number, string>; hypo: boolean; preds: Partial<Record<Who, Pred>>; at: number }
export function sanitizeProgress(raw: unknown): BoardProgress | undefined {
  if (!raw || typeof raw !== 'object') return undefined;
  const r = raw as Record<string, unknown>;
  const n = (x: unknown, max: number) => (typeof x === 'number' && isFinite(x) ? Math.max(0, Math.min(max, Math.floor(x))) : 0);
  const plan: B5Plan = {};
  if (r.plan && typeof r.plan === 'object') for (const [k, v] of Object.entries(r.plan as Record<string, unknown>)) if (typeof v === 'string' && k.length < 20 && v.length < 20) plan[k] = v;
  const links = Array.isArray(r.links) ? (r.links as unknown[]).filter((x): x is number => typeof x === 'number' && x >= 0 && x < 8).slice(0, 8) : [];
  const evidence: Record<number, string> = {};
  if (r.evidence && typeof r.evidence === 'object') for (const [k, v] of Object.entries(r.evidence as Record<string, unknown>)) if (typeof v === 'string' && Number(k) >= 0 && Number(k) < 8) evidence[Number(k)] = v.slice(0, 30);
  const preds: Partial<Record<Who, Pred>> = {};
  if (r.preds && typeof r.preds === 'object') for (const w of ['residents', 'farmers', 'industry'] as Who[]) { const v = (r.preds as Record<string, unknown>)[w]; if (v === 'ok' || v === 'short') preds[w] = v; }
  return { step: n(r.step, 4), slotIdx: n(r.slotIdx, 3), plan, techs: Array.isArray(r.techs) ? (r.techs as unknown[]).filter((x): x is string => typeof x === 'string').slice(0, 8) : [], links, evidence, hypo: r.hypo === true, preds, at: typeof r.at === 'number' ? r.at : 0 };
}
