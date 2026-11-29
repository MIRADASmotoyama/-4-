// Evolution & Mira-Link rules (pure, unit tested).
import type { MonsterId, SaveData } from '../types';
import { EVO_RULES } from '../../content/monsters';
import { findRecipe, TECHS } from '../../content/techs';
import { ITEM_MAP } from '../../content/items';

export interface Check { label: string; ok: boolean }

export function evolutionChecks(save: SaveData, id: MonsterId): { next: 2 | 3 | null; checks: Check[]; ok: boolean } {
  const m = save.monsters[id];
  if (!m || m.borrowed) return { next: null, checks: [], ok: false };
  if (m.form >= 3) return { next: null, checks: [], ok: false };
  const next = (m.form + 1) as 2 | 3;
  const r = EVO_RULES[next];
  const checks: Check[] = [{ label: `レベル ${r.level} 以上（今 Lv.${m.level}）`, ok: m.level >= r.level }];
  if (r.flag) checks.push({ label: r.flagLabel ?? r.flag, ok: !!save.flags[r.flag] });
  if (r.item) checks.push({ label: `「${ITEM_MAP[r.item]?.name ?? r.item}」を1つ持っている`, ok: (save.items[r.item] ?? 0) > 0 });
  return { next, checks, ok: checks.every((c) => c.ok) };
}

export function evolve(save: SaveData, id: MonsterId): boolean {
  const c = evolutionChecks(save, id);
  if (!c.ok || !c.next) return false;
  const m = save.monsters[id]!;
  const r = EVO_RULES[c.next];
  if (r.item) {
    save.items[r.item] = (save.items[r.item] ?? 0) - 1;
    if (save.items[r.item] <= 0) delete save.items[r.item];
  }
  m.form = c.next;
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
    save.techs.push(r.id);
    return { kind: 'new', techId: r.id };
  }
  const candidates = TECHS.filter((t) => !save.techs.includes(t.id) && (t.monsters.includes(a) || t.monsters.includes(b)));
  const hint = candidates[0]?.hint ?? 'ほかの組み合わせも試してみよう！';
  return { kind: 'none', hint };
}
