// "What does this monster do?" — derived from the real stage rules, so the text always matches the game:
// jobs when recruited, what levels improve, the new job evolution unlocks, issues it helps with, and combinations.
import { SLOTS, optionsFor, growthBonus, STAGE01_TECH, type Slot } from './stage01';
import { STAGE02, growth02, type S2Slot } from './stage02';
import { STAGE03, BLOCKS, BLOCK_LABEL, growth03 } from './stage03';
import { evoJobsOf } from './evojobs';
import links from '../../data/links.json';

export const STAGE_SHORT: Record<string, string> = { stage01: 'グリーンランド', stage02: 'アクアバレー', stage03: 'ボルトマウンテン' };
const S1_PLACE: Record<Slot, string> = { water: '水源', farm: '農場', storage: '倉庫', delivery: '配送センター' };
const S2_PLACE: Record<S2Slot, string> = { purifier: '浄水場', pipe: '水道管', monitor: '見回り' };
const S1_ISSUE: Record<Slot, string> = { water: '水が足りない', farm: 'つくれる量が少ない', storage: '保管中に傷む', delivery: '運びきれない' };
const S2_ISSUE: Record<S2Slot, string> = { purifier: '水がにごっている', pipe: '水道管からもれる', monitor: 'もれに気づけない' };

export interface Job { stage: string; place: string; effect: string; issue: string; level: string }
export interface Profile { jobs: Job[]; evo: { name: string; stage: string; place: string; work: string; knowledge: string; form: number }[]; combos: { id: string; partner: string; name: string; effect: string }[] }

const pct = (x: number) => `${Math.round(x * 100)}%`;
export function monsterProfile(id: string): Profile {
  const g1 = { [id]: { level: 2, form: 1 } };
  const jobs: Job[] = [];
  for (const sl of SLOTS) {
    const o = optionsFor(sl).find((x) => x.id === id);
    if (!o) continue;
    const kind = o.capacity !== undefined ? 'capacity' : o.boost !== undefined ? 'boost' : 'retention';
    const per = growthBonus(kind, id, g1);
    const effect = sl === 'water' ? `畑へ送る水 ${o.capacity}` : sl === 'farm' ? `つくる量 +${o.boost}` : sl === 'storage' ? `保存率 ${pct(o.retention!)}` : `運べる量 ${o.capacity}`;
    const level = kind === 'retention' ? `保存率 +${pct(per)}` : sl === 'farm' ? `つくる量 +${per}` : sl === 'water' ? `水 +${per}` : `運べる量 +${per}`;
    jobs.push({ stage: 'stage01', place: S1_PLACE[sl], effect, issue: S1_ISSUE[sl], level });
  }
  for (const sl of ['purifier', 'pipe', 'monitor'] as S2Slot[]) {
    const o = STAGE02.slots[sl].find((x) => x.id === id) as { capacity?: number; leak?: number; leakCut?: number } | undefined;
    if (!o) continue;
    const per = growth02(sl, id, g1);
    const effect = sl === 'purifier' ? `川の水を ${o.capacity} きれいに` : sl === 'pipe' ? `もれ 50% → ${pct(o.leak!)}` : `もれ −${pct(o.leakCut!)}`;
    const level = sl === 'purifier' ? `きれいにする量 +${per}` : `もれ −${(per * 100).toFixed(1)}%`;
    jobs.push({ stage: 'stage02', place: S2_PLACE[sl], effect, issue: S2_ISSUE[sl], level });
  }
  const gen = STAGE03.gen.find((x) => x.id === id);
  if (gen) jobs.push({ stage: 'stage03', place: `発電所（${gen.label}）`, effect: BLOCKS.map((b) => `${BLOCK_LABEL[b]}${gen.out[b]}`).join('・'), issue: '電気が足りない時間がある', level: `発電する時間の電気 +${growth03('gen', id, g1)}` });
  const st = STAGE03.storage.find((x) => x.id === id);
  if (st) jobs.push({ stage: 'stage03', place: `蓄電（${st.label}）`, effect: `昼のあまりを最大 ${st.cap} ためる`, issue: '夜に電気がない', level: `ためられる量 +${growth03('storage', id, g1)}` });
  const sv = STAGE03.saving.find((x) => x.id === id);
  if (sv) jobs.push({ stage: 'stage03', place: '省エネ・配分', effect: sv.label, issue: '夕方に使う電気が多すぎる', level: '進化すると効果アップ' });
  const evo = evoJobsOf(id).map((j) => ({ name: j.name, stage: j.stage, place: j.stage === 'stage01' ? S1_PLACE[j.slot as Slot] : j.stage === 'stage02' ? S2_PLACE[j.slot as S2Slot] : j.slot === 'storage' ? '蓄電' : '省エネ・配分', work: j.work, knowledge: j.knowledge, form: j.form }));
  const combos = (links.recipes as { id: string; monsters: string[]; name: string; description: string }[]).filter((r) => r.monsters.includes(id)).map((r) => {
    const card = STAGE01_TECH.find((t) => t.id === r.id);
    const fx = card ? [card.waterPlus && `水 +${card.waterPlus}`, card.boostPlus && `つくる量 +${card.boostPlus}`, card.retentionMin && `保存率 ${pct(card.retentionMin)}以上`, card.retentionPlus && `保存率 +${pct(card.retentionPlus)}`, card.deliveryPlus && `運べる量 +${card.deliveryPlus}`].filter(Boolean).join('・') : '';
    return { id: r.id, partner: r.monsters.find((m) => m !== id)!, name: r.name, effect: card ? `${r.description}（グリーンランドで ${fx}）` : r.description };
  });
  return { jobs, evo, combos };
}
