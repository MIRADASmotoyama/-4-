// Adapters for the 2026-12-07 pack content (src/data/pack/*.json → typed helpers for the game).
import quizzesJson from '../data/pack/knowledge_quizzes.json';
import monstersJson from '../data/pack/monsters.json';
import diagJson from '../data/pack/starter_diagnosis.json';
import lessonsJson from '../data/pack/board_lessons.json';
import companiesJson from '../data/pack/real_company_cards.json';
import advJson from '../data/pack/advanced_challenges.json';
import linksJson from '../data/pack/miralinks.json';
import migJson from '../data/pack/miralink_migration.json';
import storyJson from '../data/pack/story.json';
import type { MonsterId } from '../core/types';

export interface QuizItem { group?: string; id: string; prompt: string; options: string[]; answerIndex: number; explanation: string; retry?: boolean }
export const QUIZZES = quizzesJson as QuizItem[];
export const quizGroup = (g: string) => QUIZZES.filter((q) => q.group === g);

export interface PackForm { form: number; name: string; skill: string; minLevel: number; uniqueSpecialtyEvents: number; quizGroup: string }
export interface PackMonster { id: MonsterId; name: string; dream: string; field: string; recruitment: { stage: string; place: string; method: string; gameId: string; quizGroup: string }; forms: PackForm[] }
export const PACK_MONSTERS = monstersJson as PackMonster[];
export const PACK_MON = Object.fromEntries(PACK_MONSTERS.map((m) => [m.id, m])) as Record<MonsterId, PackMonster>;
export const joinQuiz = (id: MonsterId) => quizGroup(PACK_MON[id]?.recruitment.quizGroup ?? `${id}.join`);
export const nextForm = (id: MonsterId, form: number) => PACK_MON[id]?.forms.find((f) => f.form === form + 1);

export interface DiagOption { label: string; monster: MonsterId }
export const DIAGNOSIS = diagJson as { rules: string; questions: { prompt: string; options: DiagOption[] }[] };
/** 1 point per selected interest; ties show all (recommendation only, the player chooses freely). */
export function diagnose(answers: number[]): MonsterId[] {
  const score: Record<string, number> = {};
  answers.forEach((a, i) => { const m = DIAGNOSIS.questions[i]?.options[a]?.monster; if (m) score[m] = (score[m] ?? 0) + 1; });
  const max = Math.max(0, ...Object.values(score));
  return (Object.keys(score) as MonsterId[]).filter((k) => score[k] === max && max > 0);
}

export interface LessonStep { id: 'problem' | 'causes' | 'assign' | 'impact' | 'verify'; prompt: string; options?: string[]; answerIndex?: number; wrongHint?: string; chains?: string[]; cards?: { slotLabel: string; solution: string; candidateHints: string; benefit: string; tradeoff: string }[]; reflection?: string; visualCandidates?: string[] }
export const LESSONS = lessonsJson as { stage: string; steps: LessonStep[] }[];
export const lessonFor = (stage: string) => LESSONS.find((l) => l.stage === stage)!;

export interface CompanyCard { id: string; displayName: string; stage: string; monsterTags: string[]; field: string; business: string; socialContribution: string; sourceUrl: string; sourceChecked: string; extraUnlock: string | null; notice: string; philosophySummary?: string; philosophySourceUrl?: string; corporatePhilosophyVerified?: boolean; genericContextArt?: string }
export const COMPANY_CARDS = companiesJson as CompanyCard[];
/** A real-company card is shown only after its region is cleared, plus an optional extra condition (tech found / evolved form). */
export function companyUnlocked(save: { stages: Record<string, string>; techs: string[]; monsters: Record<string, { form: number } | undefined> }, c: CompanyCard): boolean {
  if (save.stages[c.stage] !== 'cleared') return false;
  if (!c.extraUnlock) return true;
  const [a, b] = c.extraUnlock.split(':');
  if (b?.startsWith('form')) return (save.monsters[a]?.form ?? 0) >= Number(b.slice(4));
  return save.techs.includes(c.extraUnlock);
}

export interface AdvChallenge { stage: string; id: string; prompt: string; options: string[]; answerIndex: number; explanation: string; art?: string; writePrompt: string }
export const ADVANCED = advJson as AdvChallenge[];

export interface PackLink { id: string; monsters: MonsterId[]; technology: string; explanation: string; tradeoff: string; stage: string; battleMove: string; battleEffects: { type: string; amount: number }[]; quiz: { id: string; prompt: string; options: string[]; answerIndex: number; feedback: string }; legacy: boolean; boardRules: { stage: string; metric: string; op: string; value: number; cost?: number; status: string }[] }
export const PACK_LINKS = linksJson as PackLink[];
export const PACK_LINK = Object.fromEntries(PACK_LINKS.map((l) => [l.id, l])) as Record<string, PackLink>;
export const LINK_ALIASES = ((migJson as { aliases?: Record<string, string> }).aliases ?? {}) as Record<string, string>;
export const STORY = storyJson as { id: string; title: string; boss?: string; scenes: { id: string; place: string; speaker: string; line: string; nextAction: string }[] }[];
export const storyScene = (chapter: string, scene: string) => STORY.find((c) => c.id === chapter)?.scenes.find((s) => s.id === scene);
