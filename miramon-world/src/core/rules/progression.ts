// Evolution & Mira-Link rules (pure, unit tested).
import type { MonsterId, SaveData } from '../types';
import { nextForm } from '../../content/pack';
import { achievements } from '../v4';
import { findRecipe, TECHS } from '../../content/techs';
import { evoInvestCheck, linkInvestCheck } from '../v6/finance6';

export interface Check { label: string; ok: boolean }

/**
 * Evolution (2026-12-07 pack rule): level + unique specialty achievements (main-story events: joining, ability games,
 * plan success, boss battles, Mira-Link discoveries). The 3-question knowledge quiz is run by the UI before evolve().
 * Only forms with official art exist in the pack data; other forms stay locked as future slots. Forms already
 * reached are never taken back. No jobs, items or stage flags are required any more.
 */
export function evolutionChecks(save: SaveData, id: MonsterId): { next: 2 | 3 | null; checks: Check[]; ok: boolean; quizGroup?: string } {
  const m = save.monsters[id];
  if (!m || m.borrowed) return { next: null, checks: [], ok: false };
  const f = nextForm(id, m.form);
  if (!f) return { next: null, checks: [], ok: false };
  const got = achievements(save, id).length;
  const checks: Check[] = [
    { label: `レベル ${f.minLevel} 以上（今 Lv.${m.level}）`, ok: m.level >= f.minLevel },
    { label: `専門の活やく ${f.uniqueSpecialtyEvents} 種類（今 ${Math.min(got, f.uniqueSpecialtyEvents)}）`, ok: got >= f.uniqueSpecialtyEvents },
    // v6: experience of investing in the Miramon's own business domain (practice account counts; a profit is not needed)
    evoInvestCheck(save, id),
  ];
  return { next: f.form as 2 | 3, checks, ok: checks.every((c) => c.ok), quizGroup: f.quizGroup };
}

export function evolve(save: SaveData, id: MonsterId): boolean {
  const c = evolutionChecks(save, id);
  if (!c.ok || !c.next) return false;
  save.monsters[id]!.form = c.next;
  return true;
}

export type LinkResult =
  | { kind: 'new'; techId: string }
  | { kind: 'known'; techId: string }
  | { kind: 'none'; hint: string }
  | { kind: 'invalid'; reason: string };

export function miraLink(save: SaveData, a: MonsterId, b: MonsterId): LinkResult {
  if (a === b) return { kind: 'invalid', reason: 'ちがう2体を選んでね。' };
  if (!save.monsters[a] || !save.monsters[b] || save.monsters[a]!.borrowed || save.monsters[b]!.borrowed) return { kind: 'invalid', reason: '仲間のミラモンを選んでね。' };
  const r = findRecipe(a, b);
  if (r) {
    if (save.techs.includes(r.id)) return { kind: 'known', techId: r.id };
    // v6: a new link also needs investing experience in both Miramon's business domains (practice counts)
    const inv = linkInvestCheck(save, a, b);
    if (!inv.ok) return { kind: 'invalid', reason: `この2体の力は合わさりそう！ でもその前に、投資の練習で「${inv.missing.join('」「')}」を体験してみよう（もうけは関係ないよ）。` };
    save.techs.push(r.id);
    return { kind: 'new', techId: r.id };
  }
  const candidates = TECHS.filter((t) => !save.techs.includes(t.id) && (t.monsters.includes(a) || t.monsters.includes(b)));
  const hint = candidates[0]?.hint ?? 'ほかの組み合わせも試してみよう！';
  return { kind: 'none', hint };
}
