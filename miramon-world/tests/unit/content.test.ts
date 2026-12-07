import { describe, it, expect } from 'vitest';
import { existsSync } from 'node:fs';
import { resolve } from 'node:path';
import monsters from '../../src/data/monsters.json';
import links from '../../src/data/links.json';
import world from '../../src/data/world.json';
import { MAPS } from '../../src/content/maps';
import { DIALOGUES } from '../../src/content/dialogues';
import { CHARACTERS } from '../../src/content/npcs';
import { CLUES, CLUE_MAP } from '../../src/content/clues';
import { ITEM_MAP } from '../../src/content/items';
import { S1_NODES, S1_REQUIRED_LINKS } from '../../src/content/board';
import { COMPANIES, TECHS } from '../../src/content/techs';
import type { Action, Condition } from '../../src/core/types';

const ids = monsters.monsters.map((m) => m.id);
const pub = (p: string) => resolve(__dirname, '../../public', p);

function walkActions(acts: Action[] | undefined, out: Action[]) {
  for (const a of acts ?? []) out.push(a);
}
function walkCond(c: Condition | undefined, out: Condition[]) {
  if (!c) return;
  out.push(c);
  if ('all' in c) c.all.forEach((x) => walkCond(x, out));
  if ('any' in c) c.any.forEach((x) => walkCond(x, out));
}

describe('content referential integrity', () => {
  it('12 canonical monsters with unique ids and 3 evolutions each', () => {
    expect(ids.length).toBe(12);
    expect(new Set(ids).size).toBe(12);
    for (const m of monsters.monsters) expect(m.evolutions.length).toBe(3);
  });
  it('every monster has form-1 artwork', () => {
    for (const id of ids) expect(existsSync(pub(`assets/monsters/${id}.webp`)), id).toBe(true);
  });
  it('mira-link recipes reference existing monsters and are unique', () => {
    const keys = new Set<string>();
    for (const r of links.recipes) {
      for (const m of r.monsters) expect(ids).toContain(m);
      const k = [...r.monsters].sort().join('+');
      expect(keys.has(k)).toBe(false);
      keys.add(k);
    }
    expect(TECHS.every((t) => t.detail && t.hint)).toBe(true);
  });
  it('world stages are unique; unlockAfter points to existing stages', () => {
    const sid = world.stages.map((s) => s.id);
    expect(new Set(sid).size).toBe(sid.length);
    for (const s of world.stages) if (s.unlockAfter) expect(sid).toContain(s.unlockAfter);
  });
  it('maps: unique interactable ids, valid dialogues / characters / monsters / clues / items', () => {
    const actions: Action[] = [];
    const conds: Condition[] = [];
    for (const m of Object.values(MAPS)) {
      const seen = new Set<string>();
      for (const it of m.interact) {
        expect(seen.has(it.id), `${m.id}:${it.id}`).toBe(false);
        seen.add(it.id);
        if (it.char) expect(CHARACTERS[it.char], it.char).toBeDefined();
        if (it.monster) expect(ids).toContain(it.monster);
        walkCond(it.when, conds);
        walkCond(it.alertWhen, conds);
        for (const t of it.talk) {
          if (t.dialogue) expect(DIALOGUES[t.dialogue], `${m.id}:${it.id} → ${t.dialogue}`).toBeDefined();
          walkActions(t.actions, actions);
          walkCond(t.when, conds);
        }
      }
      for (const o of m.objects) walkCond(o.when, conds);
      for (const g of m.ground) if ('when' in g) walkCond(g.when, conds);
    }
    for (const d of Object.values(DIALOGUES)) {
      walkActions(d.onEnd, actions);
      for (const l of d.lines) if (l.s && !['player', 'partner'].includes(l.s)) expect(CHARACTERS[l.s] ?? (ids.includes(l.s) ? true : undefined), `${d.id} speaker ${l.s}`).toBeDefined();
    }
    for (const a of actions) {
      if (a.type === 'dialogue') expect(DIALOGUES[a.id], a.id).toBeDefined();
      if (a.type === 'clue') expect(CLUE_MAP[a.id], a.id).toBeDefined();
      if (a.type === 'item') expect(ITEM_MAP[a.id], a.id).toBeDefined();
      if (a.type === 'monster' || a.type === 'seen') expect(ids).toContain(a.id);
      if (a.type === 'goto') expect(MAPS[a.map], a.map).toBeDefined();
    }
    for (const c of conds) {
      if ('clue' in c) expect(CLUE_MAP[c.clue], c.clue).toBeDefined();
      if ('has' in c) expect(ids).toContain(c.has);
    }
  });
  it('clue ids unique; board nodes reference existing clues', () => {
    expect(new Set(CLUES.map((c) => c.id)).size).toBe(CLUES.length);
    for (const n of S1_NODES) for (const r of n.requires) expect(CLUE_MAP[r], r).toBeDefined();
    const nodeIds = S1_NODES.map((n) => n.id);
    for (const [a, b] of S1_REQUIRED_LINKS) { expect(nodeIds).toContain(a); expect(nodeIds).toContain(b); }
  });
  it('character portraits exist', () => {
    for (const c of Object.values(CHARACTERS)) expect(existsSync(pub(c.portrait)), c.portrait).toBe(true);
  });
  it('companies shown only when verified and carry URL + check date', () => {
    for (const c of COMPANIES) {
      if (c.verified) { expect(c.url).toMatch(/^https:\/\//); expect(c.checkedAt).toMatch(/^\d{4}-\d{2}-\d{2}$/); }
    }
  });
});
