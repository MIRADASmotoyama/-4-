// v5 (§13): the record of HOW the child thought — first and later hypothesis, what was investigated, the causal map,
// each run (prediction → result, reasons, what was changed and why), what they put first, hints used, missions,
// link experiments, investment research and boss reading. Plain text lines for the learning screen and the report.
// Free text is NOT graded here: it goes to the existing written-answer log for the teacher to read.
import type { SaveData } from '../types';
import type { RegionId } from '../v4';
import { AXIS_LABEL, type Axis } from './eval';
import { CHANGE_WHAT, CHANGE_WHY } from './state';
import { MISSIONS } from './missions';
import { LINK_SPEC_MAP } from './links5';
import { REASONS, ROUND_MAP, actualChange, predOf } from './research';
import { MODEL_MAP } from '../rules/invest';

export const HYPO: Record<string, string> = {
  farm: '畑でつくる量が少ない', store: '倉庫で傷んでいる', truck: 'トラックが足りない', market: '市場ですてている', eat: 'みんなが前よりたくさん食べる', many: '原因はいくつもある',
  amount: '川の水の量が足りない', quality: '水がにごっていて飲めない', leak: '運ぶとちゅうでもれている', use: 'みんなが水を使いすぎている',
  more: '発電所をふやせば解決', time: '時間によって足りなさがちがう', waste: 'むだづかいが多い',
};
const UNIT: Record<RegionId, string> = { stage01: '人分（食べられる量）', stage02: '（家庭に届く飲める水）', stage03: '（足りない電気）' };
const label = (list: { id: string; label: string }[], id?: string) => list.find((x) => x.id === id)?.label ?? id ?? '';

/** Thinking-process lines for one region quest (empty when the quest was never opened). */
export function questLines(save: SaveData, stage: RegionId): string[] {
  const q = save.v5?.quests?.[stage];
  if (!q) return [];
  const out: string[] = [];
  if (q.hypo) out.push(`はじめの仮説：${HYPO[q.hypo] ?? q.hypo}${q.hypoAfter ? ` → 調べたあと：${HYPO[q.hypoAfter] ?? q.hypoAfter}` : ''}`);
  if (q.talked.length || q.found.length) out.push(`調べたこと：話 ${q.talked.length}・記録や証拠 ${q.found.length}${q.settled.length ? `・くいちがいを確かめた ${q.settled.length}` : ''}`);
  if (q.arrows.length) out.push(`因果マップ：矢印 ${q.arrows.length}本`);
  if (q.experiment?.length) out.push(`実験：ためした順番 ${q.experiment.length}通り`);
  if (q.forecast) out.push(`使用量の予測：${Object.entries(q.forecast).map(([k, v]) => `${({ morning: '朝', day: '昼', evening: '夕方', night: '夜' } as Record<string, string>)[k] ?? k}${v}`).join('・')}`);
  q.runs.forEach((r, i) => {
    const ch = r.change ? `／変えた：${label(CHANGE_WHAT, r.change.what)}（${label(CHANGE_WHY, r.change.why)}）` : '';
    out.push(`${i + 1}回目${r.scenario && r.scenario !== 'normal' && r.scenario !== 'cloudy_windy' ? `（${r.scenario}）` : ''}：予想 ${r.pred.value} → 結果 ${r.result.value}${UNIT[stage]}・${r.result.pass ? '目標達成' : '未達成'}／理由カード ${r.reasons.length}枚${ch}`);
  });
  if (q.priority) out.push(`いちばん大切にしたこと：${AXIS_LABEL[q.priority as Axis] ?? q.priority}`);
  if (q.advanced.length) out.push(`発展ミッション：${q.advanced.length}件クリア`);
  const prefix = stage === 'stage01' ? 's1.' : stage === 'stage02' ? 's2.' : 's3.';
  const hints = Object.entries(save.v5?.hints ?? {}).filter(([k]) => k.startsWith(prefix));
  if (hints.length) out.push(`ドクター・ミラのヒント：${hints.map(([, n]) => `段階${n}`).join('・')}まで見た`);
  const br = save.v5?.bossReads?.[stage];
  if (br) out.push(`ボスの行動の読み：${br.right}/${br.tries} 当たり${br.won ? `（${({ hp: '力を弱めて', flow: '流れを取りもどして', clean: '水をきれいにして', storm: '電気を守りきって' } as Record<string, string>)[br.won] ?? ''}勝利）` : ''}`);
  return out;
}

export function missionLines(save: SaveData): string[] {
  const m = save.v5?.missions ?? {};
  return MISSIONS.filter((x) => m[x.id]).map((x) => `${x.kind === 'recruit' ? 'なかま' : '進化'}「${x.title}」：${m[x.id].done ? '成功' : 'とちゅう'}（ためした ${m[x.id].tries}回・ヒント 段階${m[x.id].hints}）`);
}
export function linkLines(save: SaveData): string[] {
  return Object.entries(save.v5?.lab ?? {}).map(([id, e]) => `${LINK_SPEC_MAP[id]?.meaning.split('＝')[1] ?? id}：予想${e.ok ? 'どおり' : 'とちがった'}`);
}
export function researchLines(save: SaveData): string[] {
  return (save.v5?.research ?? []).map((r) => {
    const [rid, text] = r.reason.split('｜');
    const what = MODEL_MAP[r.choice]?.name ?? (r.choice === 'save' ? '投資しないで残す' : '冒険に使う');
    const ch = MODEL_MAP[r.choice] ? actualChange(r.round, r.choice) : null;
    const next = ROUND_MAP[r.round]?.next;
    const after = ch && next && save.stages[next] === 'cleared' ? `／その後 ${ch.pct >= 0 ? '+' : ''}${ch.pct}%（予想${predOf(ch.pct) === r.pred ? 'どおり' : 'とちがう'}）` : '';
    return `${what}：理由「${label(REASONS as unknown as { id: string; label: string }[], rid)}」${text ? `・自分の言葉「${text}」` : ''}／理由の見直し ${r.reasonScore ?? 0}/3${after}`;
  });
}
