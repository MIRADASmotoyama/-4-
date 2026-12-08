import { questLines } from '../core/v5/record';
// v4.1 F (2026-12-07): learning record views built only from what the save already holds (no new scoring).
// - diaryCards: the child's 冒険日記 card per region — 学んだこと・発見・次の目標.
// - reportRegions: the parent/teacher report grouped by region — 探究力・知識・投資判断・記述（原文）・講師所見,
//   keeping 未回答 (nothing written) and 未評価 (written, not scored) distinct.
import type { SaveData, MonsterId } from '../core/types';
import { regionState, v4r, writeStatus, type LogEntry, type RegionId } from '../core/v4';
import { CLUES } from './clues';
import { LESSONS, PACK_MON } from './pack';
import { MONSTER_MAP } from './monsters';
import { TECH_MAP } from './techs';
import { BOARD_TECH_MAP } from '../core/rules/miralinkBoard';

export const REGION_LABEL: Record<RegionId, string> = { stage01: 'グリーンランド（食料）', stage02: 'アクアバレー（水）', stage03: 'ボルトマウンテン（電気）' };
const REGIONS: RegionId[] = ['stage01', 'stage02', 'stage03'];
const STAGE01_TECHS = ['agri-aqua', 'agri-tech', 'ener-friz', 'friz-logi'];

export interface DiaryCard { stage: RegionId; title: string; learned: string[]; found: string[]; next: string }

const problemOf = (st: RegionId) => {
  const p = LESSONS.find((l) => l.stage === st)?.steps.find((s) => s.id === 'problem');
  return p?.options?.[p.answerIndex ?? 0] ?? '';
};
const chainsOf = (st: RegionId) => LESSONS.find((l) => l.stage === st)?.steps.find((s) => s.id === 'causes')?.chains ?? [];

export function diaryCards(save: SaveData): DiaryCard[] {
  const v = v4r(save);
  const out: DiaryCard[] = [];
  for (const st of REGIONS) {
    const state = regionState(save, st);
    if (state === 'locked' && save.stages[st] === 'locked') continue;
    const flag = { stage01: 's1', stage02: 's2', stage03: 's3' }[st];
    const learned: string[] = [];
    const found: string[] = [];
    const clueTotal = CLUES.filter((c) => c.stage === st).length;
    const clueGot = CLUES.filter((c) => c.stage === st && save.clues.includes(c.id)).length;
    if (save.flags[`${flag}.board`]) {
      learned.push(`困りごと：「${problemOf(st)}」`);
      learned.push(`原因と結果のつながりを ${chainsOf(st).length} つ見つけた（${chainsOf(st).map((c) => c.split('→')[0]).join('・')}）`);
    }
    const ap = v.approved[st];
    if (ap) {
      learned.push(`作戦：${ap.team.map((m) => MONSTER_MAP[m as MonsterId]?.name ?? m).join('＋')}${ap.techs.length ? `（技術：${ap.techs.map((t) => TECH_MAP[t]?.name ?? t).join('・')}）` : ''}`);
      const sc = Object.entries(ap.score).filter(([k]) => k !== '費用').map(([k, x]) => `${k} ${x}`).join('・');
      if (sc) learned.push(`検証の結果：${sc}`);
    }
    if (!learned.length) learned.push('まだこれから。住民の話を聞いて、調べてみよう。');
    found.push(`調査の手がかり ${clueGot}/${clueTotal}`);
    const mons = (Object.keys(save.monsters) as MonsterId[]).filter((m) => !save.monsters[m]?.borrowed && PACK_MON[m]?.recruitment.stage === st);
    if (mons.length) found.push(`仲間：${mons.map((m) => MONSTER_MAP[m].name).join('・')}`);
    const techs = save.techs.filter((t) => (st === 'stage01' ? STAGE01_TECHS.includes(t) : BOARD_TECH_MAP[t]?.stage === st));
    if (techs.length) found.push(`ボードで使える技術：${techs.map((t) => TECH_MAP[t]?.name ?? t).join('・')}`);
    const next = state === 'cleared' || state === 'restored'
      ? (st === 'stage03' ? '発展問題や図鑑の残りにチャレンジしよう' : '次の地域へ出発しよう')
      : state === 'planApproved' ? '作戦の鍵を持って、ボスに再挑戦しよう'
        : state === 'finalBossWon' ? '地域の復旧を見とどけよう'
          : save.flags[`${flag}.board`] ? '仲間をそろえて、作戦を検証して「作戦の鍵」を手に入れよう'
            : '住民の話を聞いて、本部のボードで「問題」と「原因」を考えよう';
    out.push({ stage: st, title: REGION_LABEL[st], learned, found, next });
  }
  return out;
}

export interface ReportRegion { stage: RegionId; title: string; inquiry: string[]; knowledge: string[]; invest: string[]; writes: { prompt: string; text: string; status: ReturnType<typeof writeStatus>; teacher: string }[] }

/** teacherNote: rubric scores + comment as text, or 未評価 / 未回答. */
export function reportRegions(save: SaveData, rubricNames: string[], slots: { eventId: string; stage: string; prompt: string }[]): ReportRegion[] {
  const v = v4r(save);
  const log = Object.values(v.log);
  return REGIONS.filter((st) => save.stages[st] !== 'locked').map((st) => {
    const mine = log.filter((e) => e.stage === st);
    const board = mine.filter((e) => e.kind === 'board');
    // v5: the inquiry quest's thinking record first, then any answers from the older board
    const inquiry = [...questLines(save, st), ...board.map((e) => `${e.prompt}：${e.latestAnswer}${e.attempts > 1 ? `（${e.attempts}回目で決定。はじめ「${e.firstAnswer}」）` : ''}`)];
    const quizzes = mine.filter((e) => e.kind === 'quiz');
    const knowledge = [`クイズ ${quizzes.length}問・再挑戦して理解 ${quizzes.filter((e) => e.attempts > 1).length}問`, ...quizzes.filter((e) => e.attempts > 1).slice(0, 8).map((e) => `${e.prompt}：はじめ「${e.firstAnswer}」→ さいご「${e.latestAnswer}」`)];
    const invest = mine.filter((e) => e.kind === 'invest').map((e) => `${e.prompt}：${e.latestAnswer}`);
    const teacher = (e?: LogEntry) => (!e || !e.writtenText.trim() ? '—' : e.teacherScore ? `${rubricNames.map((n, k) => `${n} ${e.teacherScore![k]}`).join('／')}${e.teacherComment ? `　所見：${e.teacherComment}` : ''}` : '未評価');
    const ids = new Set(slots.filter((x) => x.stage === st).map((x) => x.eventId));
    const writes = [...slots.filter((x) => x.stage === st).map((x) => ({ prompt: x.prompt, e: v.log[x.eventId] })), ...mine.filter((e) => e.writtenText && !ids.has(e.eventId)).map((e) => ({ prompt: e.prompt, e }))]
      .map(({ prompt, e }) => ({ prompt, text: e?.writtenText ?? '', status: writeStatus(e), teacher: teacher(e) }));
    return { stage: st, title: REGION_LABEL[st], inquiry: inquiry.length ? inquiry : ['未回答'], knowledge, invest: invest.length ? invest : ['記録なし（投資はしなくてもよい）'], writes };
  });
}
