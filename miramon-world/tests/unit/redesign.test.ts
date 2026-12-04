// Education redesign (2026-12-03): connection rules, monster contribution, real-world discovery,
// applied missions, own-solution submissions and the teacher-confirmed RP ledger.
import { describe, expect, it } from 'vitest';
import { ACTIONS, ROLES, CAPABILITIES, candidatesForSolution, contributions, monstersForCause, usedActionIds, actionsForMonster } from '../../src/content/actions';
import { BOARDS } from '../../src/content/boards';
import { optionsFor, SLOTS } from '../../src/core/rules/stage01';
import { STAGE02 } from '../../src/core/rules/stage02';
import { STAGE03 } from '../../src/core/rules/stage03';
import { CASES, casesFor, caseVisible, displayName, MISSIONS, checkMission, featureOpen } from '../../src/content/discovery';
import { MONSTER_IDS } from '../../src/core/types';
import { newSave, sanitize } from '../../src/core/save';
import { applyEvaluation, editSubmission, emptyInquiry, newSubmission, sanitizeInquiry, submit, totalOf } from '../../src/core/inquiry';
import { contentOf, decodePublicKey, decodeSubmission, encodePublicKey, encodeSubmission, generateTeacherKeys, sha256Hex, signEvaluation, verifyEvaluation, type EvaluationPayload } from '../../src/core/evalcode';
import { DIALOGUES } from '../../src/content/dialogues';

const REAL_NAMES = ['クボタ', 'サカタ', 'ニチレイ', 'ヤマト', '日本通運'];

describe('roles & connection rules', () => {
  it('every monster has exactly one fixed role and its capabilities exist', () => {
    expect(ROLES.map((r) => r.monsterId).sort()).toEqual([...MONSTER_IDS].sort());
    for (const r of ROLES) for (const c of r.capabilities) expect(CAPABILITIES.find((x) => x.id === c)?.monsterId).toBe(r.monsterId);
  });
  it('actions use the monster’s own capability and link only to solution cards (never background/cause/effect cards)', () => {
    for (const a of ACTIONS) {
      expect(ROLES.find((r) => r.monsterId === a.monsterId)!.capabilities).toContain(a.capabilityId);
      const def = BOARDS[a.stageId];
      expect(def.solutions.find((s) => s.id === a.solutionId), a.actionId).toBeTruthy();
      expect(def.cards.find((c) => c.id === a.solutionId)).toBeUndefined();
      expect(new Set(ACTIONS.map((x) => x.actionId)).size).toBe(ACTIONS.length);
    }
  });
  it('board candidates == the solution’s monsters (only related monsters are shown, all existing routes kept)', () => {
    for (const def of Object.values(BOARDS)) for (const s of def.solutions) expect(new Set(candidatesForSolution(def.stage, s.id))).toEqual(new Set(s.monsters));
  });
  it('stage 1 shows ≤ 2 candidates per solution, and plan freedom grows by stage', () => {
    const max = (st: string) => Math.max(...BOARDS[st].solutions.map((s) => candidatesForSolution(st, s.id).length));
    expect(max('stage01')).toBeLessThanOrEqual(2);
    expect(max('stage02')).toBeLessThanOrEqual(3);
    // freedom grows through the plan: number of placement combinations per stage
    // monster choices only (residents' help options are a safety net, not extra freedom)
    const s1 = SLOTS.reduce((a, s) => a * optionsFor(s).filter((o) => !o.id.startsWith('local_')).length, 1);
    const s2 = STAGE02.slots.purifier.length * STAGE02.slots.pipe.length * STAGE02.slots.monitor.length * 2;
    const s3 = STAGE03.gen.length * STAGE03.gen.length * STAGE03.storage.length * STAGE03.saving.length;
    expect(s1).toBeLessThan(s2);
    expect(s2).toBeLessThan(s3);
  });
  it('placement actions mirror the rule data exactly (cost and effect)', () => {
    for (const slot of SLOTS) for (const o of optionsFor(slot).filter((x) => !x.id.startsWith('local_'))) {
      const acts = ACTIONS.filter((a) => a.stageId === 'stage01' && a.slot === slot && a.monsterId === o.id);
      expect(acts.length, `${slot}/${o.id}`).toBeGreaterThan(0);
      for (const a of acts) expect(a.cost).toBe(o.cost);
    }
    for (const [slot, opts] of Object.entries(STAGE02.slots)) for (const o of opts) {
      const a = ACTIONS.find((x) => x.stageId === 'stage02' && x.slot === slot && x.monsterId === o.id)!;
      expect(a.cost).toBe(o.cost);
      expect(a.effect.ecoDelta).toBe(o.ecoDelta);
    }
    for (const [slot, opts] of [['gen', STAGE03.gen], ['storage', STAGE03.storage], ['saving', STAGE03.saving]] as const) for (const o of opts) {
      const a = ACTIONS.find((x) => x.stageId === 'stage03' && x.slot === slot && x.monsterId === o.id)!;
      expect(a, `${slot}/${o.id}`).toBeTruthy();
      expect(a.cost).toBe(o.cost);
    }
  });
  it('the needed monster depends on the cause, not on the problem name', () => {
    const d = BOARDS.stage01;
    expect(monstersForCause(d, 'rain')).toEqual(['aqua', 'ener']); // 水源を整える or 電動ポンプ（2026-12-04）
    expect(monstersForCause(d, 'labor')).toEqual(['tech', 'dro']);
    expect(monstersForCause(d, 'cold')).toContain('friz');
    expect(monstersForCause(d, 'truck')).toEqual(['logi']);
  });
  it('the same ability serves different problems in different stages', () => {
    const stages = (m: string) => new Set(actionsForMonster(m).map((a) => a.stageId));
    expect(stages('aqua').size).toBe(3);
    expect(stages('dro').size).toBeGreaterThanOrEqual(2);
    expect(stages('link').size).toBe(3);
  });
});

describe('monster contribution (real calculation)', () => {
  it('stage 1: removing each monster lowers the result it is responsible for', () => {
    const p = { stage: 'stage01' as const, team: { water: 'aqua', farm: 'agri', storage: 'friz', delivery: 'logi' }, techs: [] };
    const c = contributions(p);
    expect(c).toHaveLength(4);
    for (const x of c) {
      expect(x.outcome.with).toBe(100);
      expect(x.outcome.without).toBeLessThan(100);
      expect(x.metric.with).toBeGreaterThan(x.metric.without);
      expect(x.successWithout).toBe(false);
    }
    expect(c.find((x) => x.key === 'water')!.metric).toMatchObject({ without: 60, with: 110 });
  });
  it('stage 2 and 3 contributions come from simulate02/03', () => {
    const c2 = contributions({ stage: 'stage02', plan: { purifier: 'aqua', pipe: 'gear', monitor: 'link', route: 'B' } });
    expect(c2.find((x) => x.key === 'purifier')!.outcome.without).toBeLessThan(c2[0].outcome.with);
    const c3 = contributions({ stage: 'stage03', plan: { gen1: 'ener', gen2: 'gear', storage: 'tech', saving: 'link' } });
    expect(c3.every((x) => x.outcome.with === 0)).toBe(true);
    expect(c3.some((x) => x.outcome.without > 0)).toBe(true);
  });
  it('used actions include support roles only when they really took part', () => {
    const base = { stage: 'stage01' as const, team: { water: 'aqua', farm: 'agri', storage: 'friz', delivery: 'logi' } };
    expect(usedActionIds({ ...base, techs: [] })).not.toContain('a_01_cold_ener');
    expect(usedActionIds({ ...base, techs: ['ener-friz'] })).toContain('a_01_cold_ener');
  });
});

describe('real-world discovery & company cases', () => {
  it('every case has the required fields; verified ones carry an official URL and a check date', () => {
    for (const c of CASES) {
      for (const k of ['companyId', 'businessCaseId', 'relatedMonsterIds', 'relatedCapabilityIds', 'relatedActionIds', 'verificationStatus', 'unlockConditions', 'imageUsageRights']) expect(c, `${c.companyId}.${k}`).toHaveProperty(k);
      for (const a of c.relatedActionIds) expect(ACTIONS.find((x) => x.actionId === a), a).toBeTruthy();
      if (c.verificationStatus === 'verified') {
        expect(c.officialSourceUrl).toMatch(/^https:\/\//);
        expect(c.sourceCheckedAt).toMatch(/^\d{4}-\d{2}-\d{2}$/);
        expect(c.explanationForChildren.length).toBeGreaterThan(10);
      }
    }
  });
  it('unverified companies are never displayed by name', () => {
    const un = CASES.filter((c) => c.verificationStatus === 'unverified');
    expect(un.length).toBeGreaterThan(0);
    for (const c of un) {
      expect(caseVisible(c)).toBe(false);
      expect(displayName(c)).toBeNull();
    }
  });
  it('the introduced cases change with the capabilities actually used', () => {
    const a = casesFor('stage01', ['a_01_water_aqua', 'a_01_auto_tech', 'a_01_cold_friz', 'a_01_logi_logi']).filter(caseVisible).map((c) => c.companyId);
    const b = casesFor('stage01', ['a_01_water_aqua', 'a_01_grow_seed', 'a_01_cold_friz', 'a_01_logi_logi']).filter(caseVisible).map((c) => c.companyId);
    expect(a).toContain('kubota');
    expect(a).not.toContain('sakata');
    expect(b).toContain('sakata');
    expect(b).not.toContain('kubota');
    expect(casesFor('stage02', ['a_02_purify_cure']).map((c) => c.companyId)).toEqual(expect.arrayContaining(['pub_water', 'pub_health']));
  });
  it('no real company name appears in adventure dialogue or board content', () => {
    const text = JSON.stringify(DIALOGUES) + JSON.stringify(BOARDS) + JSON.stringify(ACTIONS);
    for (const n of REAL_NAMES) expect(text.includes(n), n).toBe(false);
  });
  it('discovery and company zukan open only after a clear', () => {
    const s = newSave();
    expect(featureOpen(s, 'real_world_discovery')).toBe(false);
    s.stages.stage01 = 'cleared';
    expect(featureOpen(s, 'real_world_discovery')).toBe(true);
    expect(featureOpen(s, 'own_solution')).toBe(false);
    expect(featureOpen(s, 'own_solution_cost')).toBe(false); // planned only
  });
  it('applied mission accepts several valid teams and checks roles, not one model answer', () => {
    const m = MISSIONS[0];
    expect(checkMission(m, ['logi', 'friz']).success).toBe(true);
    expect(checkMission(m, ['dro', 'friz']).success).toBe(true);
    expect(checkMission(m, ['logi', 'friz', 'ener']).bonus.find((b) => b.id === 'power')!.ok).toBe(true);
    expect(checkMission(m, ['logi', 'ener']).success).toBe(false);
    expect(checkMission(m, ['friz']).success).toBe(false);
  });
});

describe('own solutions & teacher-confirmed research points', () => {
  const mk = () => submit(editSubmission(newSubmission('stage03', 'reflection', 1), { method: '屋根に太陽光パネル', reason: '昼に電気が余るから', monsters: ['ener', 'tech'] }, 2), 3);
  async function evalCode(keys: Awaited<ReturnType<typeof generateTeacherKeys>>, sub: ReturnType<typeof mk>, over: Partial<EvaluationPayload> = {}) {
    const payload: EvaluationPayload = { evaluationId: 'ev1', evalVersion: 1, submissionId: sub.id, submissionVersion: sub.version, contentHash: await sha256Hex(contentOf(sub)), points: { A: 5, B: 3, C: 2 }, status: 'approved', comment: 'よく考えたね', oral: false, at: 10, keyId: keys.keyId, ...over };
    return signEvaluation(payload, keys.privateJwk);
  }

  it('submitting never grants points and pending does not block the story', () => {
    const s = newSave();
    s.inquiry.submissions.push(mk());
    expect(s.inquiry.submissions[0].status).toBe('pending');
    expect(s.inquiry.rp).toBe(0);
    expect(featureOpen(s, 'guided_board')).toBe(true);
  });
  it('a short answer can be submitted (no long text required); empty method cannot', () => {
    expect(submit(newSubmission('stage03', 'r')).status).toBe('draft');
    expect(submit(editSubmission(newSubmission('stage03', 'r'), { method: '風車', monsters: ['gear'] })).status).toBe('pending');
  });
  it('a teacher signature is required; a forged or unregistered code is rejected', async () => {
    const keys = await generateTeacherKeys();
    const other = await generateTeacherKeys();
    const sub = mk();
    const code = await evalCode(keys, sub);
    expect((await verifyEvaluation(code, [])).ok).toBe(false);
    expect((await verifyEvaluation(code, [{ keyId: other.keyId, jwk: other.publicJwk }])).ok).toBe(false);
    const forged = code.replace(/\.([^.]+)\.([^.]+)$/, (_m, body, sig) => `.${body.slice(0, -2)}AA.${sig}`);
    expect((await verifyEvaluation(forged, [{ keyId: keys.keyId, jwk: keys.publicJwk }])).ok).toBe(false);
    const v = await verifyEvaluation(code, [{ keyId: keys.keyId, jwk: keys.publicJwk }]);
    expect(v.ok).toBe(true);
  });
  it('no double grant; re-evaluation adds only the difference; revision request adds nothing', async () => {
    const keys = await generateTeacherKeys();
    const sub = mk();
    let st = { ...emptyInquiry(), submissions: [sub] };
    const hash = await sha256Hex(contentOf(sub));
    const v1 = await verifyEvaluation(await evalCode(keys, sub), [{ keyId: keys.keyId, jwk: keys.publicJwk }]);
    if (!v1.ok) throw new Error('verify');
    let r = applyEvaluation(st, v1.payload, hash);
    expect(r.ok && r.delta).toBe(10);
    st = r.state;
    expect(st.rp).toBe(10);
    expect(applyEvaluation(st, v1.payload, hash).ok).toBe(false); // same code twice
    // reload: sanitize keeps the ledger, so applying again is still refused
    const reloaded = sanitize(JSON.parse(JSON.stringify({ ...newSave(), inquiry: st })))!;
    expect(reloaded.inquiry.rp).toBe(10);
    expect(applyEvaluation(reloaded.inquiry, v1.payload, hash).ok).toBe(false);
    // teacher edits the evaluation 10 → 20
    const v2 = await verifyEvaluation(await evalCode(keys, sub, { evalVersion: 2, points: { A: 8, B: 7, C: 5 } }), [{ keyId: keys.keyId, jwk: keys.publicJwk }]);
    if (!v2.ok) throw new Error('verify');
    r = applyEvaluation(st, v2.payload, hash);
    expect(r.ok && r.delta).toBe(10);
    st = r.state;
    expect(st.rp).toBe(20);
    // an older version arriving later is ignored
    expect(applyEvaluation(st, v1.payload, hash).ok).toBe(false);
    // revision request on another submission grants nothing
    const sub2 = { ...mk(), id: 'sub_b' };
    st = { ...st, submissions: [...st.submissions, sub2] };
    const v3 = await verifyEvaluation(await evalCode(keys, sub2, { evaluationId: 'ev2', submissionId: 'sub_b', status: 'needsRevision', points: { A: 0, B: 0, C: 0 } }), [{ keyId: keys.keyId, jwk: keys.publicJwk }]);
    if (!v3.ok) throw new Error('verify');
    r = applyEvaluation(st, v3.payload, await sha256Hex(contentOf(sub2)));
    expect(r.ok && r.delta).toBe(0);
    expect(r.state.submissions[1].status).toBe('needsRevision');
    expect(r.state.rp).toBe(20);
  });
  it('points are capped per criterion and per submission (max 30)', () => {
    expect(totalOf({ A: 99, B: 99, C: 99 })).toBe(30);
    expect(totalOf({ A: 4, B: -3, C: 2.7 })).toBe(6);
  });
  it('editing after sending makes a new version that needs review; an evaluation of the old version is refused', async () => {
    const keys = await generateTeacherKeys();
    const sub = mk();
    const code = await evalCode(keys, sub);
    const edited = editSubmission(sub, { reason: '夜のためにバッテリーも' });
    expect(edited.version).toBe(2);
    expect(edited.status).toBe('draft');
    const v = await verifyEvaluation(code, [{ keyId: keys.keyId, jwk: keys.publicJwk }]);
    if (!v.ok) throw new Error('verify');
    const r = applyEvaluation({ ...emptyInquiry(), submissions: [edited] }, v.payload, await sha256Hex(contentOf(edited)));
    expect(r.ok).toBe(false);
    if (!r.ok) expect(r.reason).toBe('changed');
  });
  it('codes round-trip and RP cannot be edited in the save file', async () => {
    const keys = await generateTeacherKeys();
    expect(decodePublicKey(encodePublicKey(keys.publicJwk))).toMatchObject({ x: keys.publicJwk.x });
    const sub = mk();
    const code = encodeSubmission({ submissionId: sub.id, version: 1, stageId: 'stage03', missionId: 'reflection', nickname: 'ミラ', method: sub.method, reason: sub.reason, monsters: sub.monsters, kind: 'inquiry', gameResult: '', contentHash: 'x' });
    expect(decodeSubmission(code)!.method).toBe('屋根に太陽光パネル');
    expect(sanitizeInquiry({ rp: 999, ledger: {} }).rp).toBe(0);
  });
  it('old saves without the new fields still load', () => {
    const old = JSON.parse(JSON.stringify(newSave()));
    for (const k of ['usedActions', 'discovered', 'missions', 'inquiry']) delete old[k];
    const s = sanitize(old)!;
    expect(s).not.toBeNull();
    expect(s.inquiry.rp).toBe(0);
    expect(s.discovered).toEqual([]);
  });
});

describe('action facilities use registered art slots', () => {
  it('every facilityId is an art slot', async () => {
    const slots = (await import('../../src/data/art-slots.json')).default as unknown as { slots?: { id: string }[] } | { id: string }[];
    const list = Array.isArray(slots) ? slots : slots.slots ?? [];
    const ids = new Set(list.map((s) => s.id));
    for (const a of ACTIONS) expect(ids.has(a.facilityId), a.facilityId).toBe(true);
  });
});
