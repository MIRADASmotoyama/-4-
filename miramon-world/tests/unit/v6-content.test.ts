import { describe, it, expect } from 'vitest';
import { STAGES6, V6_STAGE_IDS } from '../../src/content/v6';
import { MODEL, simulate } from '../../src/core/v6/sim';
import { MON_TAGS, reachablePlans, neededMonsters } from '../../src/core/v6/puzzle';
import { checkBoard, allowEdge, edgeStatus } from '../../src/core/v6/board3';
import { DOMAIN_MAP } from '../../src/core/v6/finance6';
import { V6_OBJECTIVES } from '../../src/core/v6/bosses6';

describe('v6 stage content 4–8', () => {
  for (const id of V6_STAGE_IDS) {
    const st = STAGES6[id];
    it(`${id}: board, spots, puzzle slots, battle support and sources are consistent`, () => {
      const ids = new Set(st.board.nodes.map((n) => n.id));
      // every card is found at some spot, and every spot card exists
      const cards = st.spots.flatMap((s) => s.cards);
      for (const c of cards) expect(ids.has(c), `${id} card ${c}`).toBe(true);
      for (const n of ids) expect(cards.includes(n), `${id} node ${n} not at a spot`).toBe(true);
      for (const n of st.board.nodes) expect(st.spots.some((s) => s.id === n.sourceId), `${id} source ${n.sourceId}`).toBe(true);
      // rules only use adjacent columns and known evidence
      const col = Object.fromEntries(st.board.nodes.map((n) => [n.id, n.column]));
      for (const r of [...st.board.truth, ...st.board.contra]) {
        expect(ids.has(r.from) && ids.has(r.to)).toBe(true);
        expect(allowEdge(st.board, [], r.from, r.to).ok, `${id} ${r.from}->${r.to}`).toBe(true);
        for (const e of r.evidence) expect(ids.has(e)).toBe(true);
      }
      // a decoy cause exists and is contradicted
      const decoys = st.board.nodes.filter((n) => n.column === 'cause' && !st.board.mainCauses.includes(n.id));
      expect(decoys.length).toBeGreaterThanOrEqual(1);
      for (const c of st.board.contra) expect(edgeStatus(st.board, c, [...ids]), `${id} contra`).toBe('contradicted');
      // the truth edges complete the board when all cards are found
      const ready = checkBoard(st.board, st.board.truth.map((r) => ({ from: r.from, to: r.to })), [...ids]);
      expect(ready.ready, `${id} board`).toBe(true);
      // puzzle slots ↔ causes ↔ battle nodes
      const model = MODEL[st.key];
      expect(Object.keys(st.slotCause).sort()).toEqual(model.slots.map((s) => s.id).sort());
      for (const c of Object.values(st.slotCause)) expect(st.board.mainCauses).toContain(c);
      expect(Object.keys(st.supportNode).sort()).toEqual(model.slots.map((s) => s.id).sort());
      const nodeIds = V6_OBJECTIVES[id].nodes!.map((n) => n.id);
      for (const n of Object.values(st.supportNode)) expect(nodeIds).toContain(n);
      // metric keys match the simulator
      const r = simulate(st.key, model.slots.map((s) => s.options[0]), false);
      for (const [k] of st.metrics) expect(Object.keys(r.metrics)).toContain(k);
      // recruits are known Miramon with a valid answer, and cover every monster the puzzle needs
      for (const rc of st.recruits) { expect(MON_TAGS[rc.monster]).toBeTruthy(); expect(rc.options[rc.answer]).toBeTruthy(); }
      for (const m of neededMonsters(st.key)) expect(st.recruits.map((x) => x.monster), `${id} recruit ${m}`).toContain(m);
      // more than one successful plan with recruits only
      expect(reachablePlans(st.key, st.recruits.map((x) => x.monster)).length).toBeGreaterThanOrEqual(2);
      // story: own Miramon, official source recorded, no overclaim
      expect(MON_TAGS[st.story.monster]).toBeTruthy();
      expect(st.story.sources.length).toBeGreaterThan(0);
      for (const s of st.story.sources) { expect(s.url).toMatch(/^https:\/\/[a-z.]*go\.jp\//); expect(s.checked).toBeTruthy(); }
      expect(st.story.lines.join('')).not.toMatch(/完全に解決|もう起きない|二度と/);
      for (const d of st.domains) expect(DOMAIN_MAP[d], `${id} domain ${d}`).toBeTruthy();
    });
  }
  it('Life Island never lets the player diagnose; Recovery Town never promises no more disasters', () => {
    const s6 = JSON.stringify(STAGES6.stage06);
    expect(s6).toMatch(/医師|お医者さん/);
    expect(s6).not.toMatch(/診断してあげ|病名を決め/);
    expect(JSON.stringify(STAGES6.stage07)).not.toMatch(/災害はもう起きない|二度と起きない/);
  });
});
