// REAL WORLD DISCOVERY (after a stage clear) + applied missions. Pure helpers over src/data/*.json.
// Real company names are shown only for cases whose official source was checked (verified).
import casesJson from '../data/company-cases.json';
import missionsJson from '../data/applied-missions.json';
import unlocksJson from '../data/feature-unlocks.json';
import { ACTIONS, capabilityLabel, roleOf, type ActionDef } from './actions';
import type { SaveData } from '../core/types';

export interface BusinessCase {
  companyId: string;
  companyName: string;
  kind: 'company' | 'public' | 'job';
  businessCaseId: string;
  businessTitle: string;
  industryTags: string[];
  relatedMonsterIds: string[];
  relatedCapabilityIds: string[];
  relatedTechnologyIds: string[];
  relatedActionIds: string[];
  relatedStageIds: string[];
  socialProblem: string;
  providedValue: string;
  customerType: string;
  revenueModel: string;
  explanationForChildren: string;
  detailedExplanation: string;
  officialSourceUrl: string;
  sourceCheckedAt: string | null;
  verificationStatus: 'verified' | 'generic' | 'unverified';
  imageUsageRights: string;
  unlockConditions: { stageCleared: string; anyActionIds: string[] };
}
export const CASES = casesJson.cases as BusinessCase[];
export const JOBS = casesJson.jobsByCapability as Record<string, string[]>;
export const NEXT_QUESTION = casesJson.nextQuestion as Record<string, string>;

/** Only verified companies and generic public-job descriptions may be shown with a name. */
export function caseVisible(c: BusinessCase): boolean {
  return c.verificationStatus === 'verified' || c.verificationStatus === 'generic';
}
export function displayName(c: BusinessCase): string | null {
  return caseVisible(c) ? c.companyName : null;
}
/** Cases picked by what the player actually used (actions → capabilities → cases). */
export function casesFor(stageId: string, used: string[]): BusinessCase[] {
  const hit = CASES.filter((c) => c.unlockConditions.stageCleared === stageId && c.unlockConditions.anyActionIds.some((a) => used.includes(a)));
  const order = { verified: 0, generic: 1, unverified: 2 } as const;
  return hit.sort((a, b) => order[a.verificationStatus] - order[b.verificationStatus] || overlap(b, used) - overlap(a, used));
}
const overlap = (c: BusinessCase, used: string[]) => c.relatedActionIds.filter((a) => used.includes(a)).length;

export interface DiscoveryStep {
  monsterId: string;
  role: string;
  work: string;
  capability: string;
  jobs: string[];
  resources: string[];
  support: boolean;
}
export function discoverySteps(used: string[]): DiscoveryStep[] {
  const acts = used.map((id) => ACTIONS.find((a) => a.actionId === id)).filter(Boolean) as ActionDef[];
  return acts.map((a) => ({ monsterId: a.monsterId, role: roleOf(a.monsterId)?.role ?? '', work: a.work, capability: capabilityLabel(a.capabilityId), jobs: JOBS[a.capabilityId] ?? [], resources: a.requiredResources, support: a.roleType === 'support' }));
}
export function canOpenDiscovery(s: SaveData, stageId: string): boolean {
  return s.stages[stageId] === 'cleared';
}
/** Company/job zukan: a case is "found" once it has been shown in REAL WORLD DISCOVERY. */
export function caseFound(s: SaveData, c: BusinessCase): boolean {
  return s.discovered.includes(c.businessCaseId) && caseVisible(c);
}

// ------------------------------------------------------------------ feature unlocks
export interface FeatureUnlock { id: string; label: string; stage: string | null; unlockAfter: string | null; note?: string }
export const FEATURES = unlocksJson.features as FeatureUnlock[];
export function featureOpen(s: SaveData, id: string): boolean {
  const f = FEATURES.find((x) => x.id === id);
  if (!f) return false;
  if (f.note?.startsWith('未実装') || f.note?.startsWith('構想')) return false;
  return f.unlockAfter === null || s.stages[f.unlockAfter] === 'cleared';
}

// ------------------------------------------------------------------ applied missions
export interface Requirement { id: string; label: string; anyCapabilities: string[]; hint?: string }
export interface AppliedMission { id: string; unlockAfter: string; title: string; story: string; question: string; maxTeam: number; requirements: Requirement[]; bonuses: Requirement[]; learning: string; reward: { mira: number } }
export const MISSIONS = missionsJson.missions as AppliedMission[];

export function capabilitiesOf(monsterIds: string[]): string[] {
  return [...new Set(monsterIds.flatMap((m) => roleOf(m)?.capabilities ?? []))];
}
/** Multiple valid answers: success = every required role is covered by someone on the team. */
export function checkMission(m: AppliedMission, team: string[]) {
  const caps = capabilitiesOf(team.slice(0, m.maxTeam));
  const met = m.requirements.map((r) => ({ ...r, ok: r.anyCapabilities.some((c) => caps.includes(c)), by: team.filter((t) => (roleOf(t)?.capabilities ?? []).some((c) => r.anyCapabilities.includes(c))) }));
  const bonus = m.bonuses.map((r) => ({ ...r, ok: r.anyCapabilities.some((c) => caps.includes(c)), by: team.filter((t) => (roleOf(t)?.capabilities ?? []).some((c) => r.anyCapabilities.includes(c))) }));
  return { success: met.every((r) => r.ok), met, bonus };
}
