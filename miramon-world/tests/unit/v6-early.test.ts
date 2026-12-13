// v6 final: stages 1–3 on the 3-column board + multi puzzle, and the one-time migration of older saves (with backup).
import { describe, expect, it } from 'vitest';
import { EARLY, EARLY_IDS } from '../../src/content/v6/early';
import { allowEdge, checkBoard } from '../../src/core/v6/board3';
import { earlyBoardReady, earlyFound, earlyMissing, earlyPlanned, migrateEarly, MIGRATION_FLAG } from '../../src/core/v6/early';
import { loadSave, newSave, PRE_V6F_KEY, SAVE_KEY, sanitize, writeSave, type KVStorage } from '../../src/core/save';
import { MODEL } from '../../src/core/v6/sim';
import { STAGES6 } from '../../src/content/v6';
import type { SaveData } from '../../src/core/types';

const mem = (): KVStorage & { m: Map<string, string> } => {
  const m = new Map<string, string>();
  return { m, getItem: (k) => m.get(k) ?? null, setItem: (k, v) => { m.set(k, v); }, removeItem: (k) => { m.delete(k); } };
};
const ALL_RECORDS: Record<string, string[]> = {
  stage01: ['d_water', 'd_farm', 'd_cold', 'd_truck', 'd_shelf', 'd_eat'],
  stage02: ['x_tap', 'x_river', 'x_spring', 'x_order', 'x_need', 'x_leak'],
  stage03: ['y_forecast', 'y_plant', 'u_homes', 'u_factory', 'y_hospital', 'y_use'],
};
function withQuest(id: string, phase: number, found: string[] = []): SaveData {
  const s = newSave();
  delete s.flags[MIGRATION_FLAG]; // an older save
  s.v5 = { ...(s.v5 ?? {}), quests: { [id]: { phase, found, talked: [], plan: ['a'], runs: [], settled: [], discoveries: [], advanced: [] } } } as unknown as SaveData['v5'];
  return s;
}

describe('v6 final: one board for all 8 regions', () => {
  it('stages 1–8 use the same 3 columns; every rule link is allowed (neighbouring columns only)', () => {
    const defs = [...EARLY_IDS.map((id) => EARLY[id].board), ...Object.values(STAGES6).map((s) => s.board)];
    expect(defs).toHaveLength(8);
    for (const d of defs) {
      for (const r of [...d.truth, ...d.contra]) expect(allowEdge(d, [], r.from, r.to).ok, `${d.stageId} ${r.from}->${r.to}`).toBe(true);
      expect(new Set(d.nodes.map((n) => n.column))).toEqual(new Set(['fact', 'cause', 'impact']));
      const f = d.nodes.find((n) => n.column === 'fact')!.id; const i = d.nodes.find((n) => n.column === 'impact')!.id;
      expect(allowEdge(d, [], f, i).ok).toBe(false); // no skipping the cause column
    }
  });
  it('stages 1–3: the puzzle slots answer the main causes; all facts can be found in the region', () => {
    for (const id of EARLY_IDS) {
      const st = EARLY[id];
      expect(Object.values(st.slotCause).sort()).toEqual([...st.board.mainCauses].sort());
      expect(Object.keys(st.slotCause)).toEqual(MODEL[st.key].slots.map((s) => s.id));
      const s = withQuest(id, 2, ALL_RECORDS[id]);
      expect(earlyMissing(s, id)).toEqual([]);
      const found = earlyFound(s, id);
      expect(checkBoard(st.board, st.board.truth, found)).toMatchObject({ ready: true, contradicted: 0 });
      // a rumour card is contradicted by a record (wrong hypotheses are not punished: the link stays until a record says no)
      expect(checkBoard(st.board, st.board.contra, found).contradicted).toBe(st.board.contra.length);
    }
  });
  it('a fact stays closed until its record is found; the board says where to look', () => {
    const s = withQuest('stage02', 2, ['x_tap']);
    expect(earlyFound(s, 'stage02')).toContain('e2_f_tap');
    expect(earlyMissing(s, 'stage02').map((m) => m.where)).toContain('村の古い水道管');
    expect(earlyBoardReady(s, 'stage02')).toBe(false);
  });
});

describe('v6 final: migration of older saves', () => {
  it('a key holder keeps everything; the board is filled from the records (can be redone)', () => {
    const s = withQuest('stage01', 6, ['d_farm']);
    s.v4 = { ...(s.v4 as object), approved: { stage01: { team: ['agri'] } } } as unknown as SaveData['v4'];
    s.mira = 1234; s.monsters.agri = { id: 'agri', level: 5, exp: 3, form: 2, obtainedAt: 1 };
    expect(migrateEarly(s)).toBe(true);
    expect(s.v5!.quests.stage01!.phase).toBe(7);
    expect(s.v6!.regions.stage01).toMatchObject({ migrated: true });
    expect(earlyBoardReady(s, 'stage01')).toBe(true);
    expect(earlyPlanned(s, 'stage01')).toBe(true);
    expect(s.mira).toBe(1234);
    expect(s.monsters.agri!.form).toBe(2);
    expect(s.v5!.quests.stage01!.plan).toEqual(['a']);
  });
  it('without the key, only the board is redone (records and plans stay); never twice', () => {
    const s = withQuest('stage03', 4, ['y_plant']);
    expect(migrateEarly(s)).toBe(true);
    expect(s.v5!.quests.stage03!.phase).toBe(2);
    expect(s.v5!.quests.stage03!.found).toEqual(['y_plant']);
    s.v5!.quests.stage03!.phase = 5;
    expect(migrateEarly(s)).toBe(false); // flag set: no double migration
    expect(s.v5!.quests.stage03!.phase).toBe(5);
  });
  it('new saves are never migrated; a quest before the board is untouched', () => {
    const n = newSave();
    n.v5 = { quests: { stage02: { phase: 4 } } } as unknown as SaveData['v5'];
    expect(migrateEarly(n)).toBe(false);
    const s = withQuest('stage02', 1);
    migrateEarly(s);
    expect(s.v5!.quests.stage02!.phase).toBe(1);
  });
  it('loading an older save keeps a backup of the raw data once; the saved game then carries the flag', () => {
    const st = mem();
    const old = withQuest('stage01', 4, ['d_farm']);
    const raw = JSON.stringify(old);
    st.setItem(SAVE_KEY, raw);
    const r = loadSave(st);
    expect(r.status).toBe('ok');
    expect(st.getItem(PRE_V6F_KEY)).toBe(raw);
    const loaded = (r as { save: SaveData }).save;
    expect(loaded.flags[MIGRATION_FLAG]).toBe(true);
    expect(loaded.v5!.quests.stage01!.phase).toBe(2);
    writeSave(loaded, st);
    const again = sanitize(JSON.parse(st.getItem(SAVE_KEY)!))!;
    expect(again.v5!.quests.stage01!.phase).toBe(2);
    loadSave(st);
    expect(st.getItem(PRE_V6F_KEY)).toBe(raw); // never overwritten
  });
});
