// Evolution jobs: evolving (form 2) unlocks a NEW job in a stage project, linked to the knowledge learned in the evolution challenge.
import data from '../../data/evolution-jobs.json';
import type { Growth } from './stage01';

export interface EvoJob { monster: string; form: number; stage: string; slot: string; name: string; work: string; knowledge: string; option: Record<string, number | string> & { id: string; cost: number; ecoDelta: number } }
export const EVO_JOBS = data.jobs as unknown as EvoJob[];

/** Options that evolution adds to a slot (all of them; the UI locks the ones not yet unlocked). */
export function evoOptions<T>(stage: string, slot: string): T[] {
  return EVO_JOBS.filter((j) => j.stage === stage && j.slot === slot).map((j) => ({ ...j.option, evo: true }) as unknown as T);
}
export function evoJobFor(stage: string, slot: string, id: string | undefined): EvoJob | undefined {
  return EVO_JOBS.find((j) => j.stage === stage && j.slot === slot && j.monster === id);
}
export function evoJobsOf(monster: string): EvoJob[] {
  return EVO_JOBS.filter((j) => j.monster === monster);
}
export function evoUnlocked(job: EvoJob | undefined, g?: Growth): boolean {
  return !!job && (g?.[job.monster]?.form ?? 1) >= job.form;
}
