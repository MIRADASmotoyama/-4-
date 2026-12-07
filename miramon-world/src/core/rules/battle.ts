// Boss battles (pack battle.json, provisional tuning). Pure, deterministic, unit tested.
// Turn: the boss telegraphs its next move (and real target) → the player picks one action per Miramon →
// resolution order guard → interrupt → heal/shield → damage → boss. Max 3 Miramon. No randomness.
import battle from '../../data/pack/battle.json';
import links from '../../data/pack/miralinks.json';
import type { MonsterId } from '../types';
import monstersJson from '../../data/monsters.json';
const MONSTER_NAME: Record<string, string> = Object.fromEntries((monstersJson as { monsters: { id: string; name: string }[] }).monsters.map((m) => [m.id, m.name]));

export const BATTLE = battle;
export type BossId = 'grantor' | 'sandrain' | 'voltreis';
export interface BossMove { id: string; label: string; telegraph: string; type: 'single' | 'heal' | 'all' | 'charge'; damage?: number; amount?: number; ifChargeInterrupted?: number }
export interface BossDef { id: BossId; stage: string; name: string; hp: number; art: string; moves: BossMove[] }
export const BOSSES = battle.bosses as BossDef[];
export const bossForStage = (stage: string) => BOSSES.find((b) => b.stage === stage)!;
export interface Special { monster: string; name: string; effect: 'interrupt' | 'shield' | 'damage' | 'heal'; amount: number }
export const SPECIALS = Object.fromEntries((battle.specialtyMoves as Special[]).map((s) => [s.monster, s])) as Record<string, Special>;
export interface LinkEffect { type: 'damage' | 'interrupt' | 'shieldAll' | 'healAll'; amount: number }
export interface LinkDef { id: string; monsters: string[]; technology: string; battleMove: string; battleEffects: LinkEffect[] }
export const LINKS = links as unknown as LinkDef[];

const B = battle.baseStats;
export const PARTY_MAX = battle.partyMax;
export const GAUGE_MAX = battle.linkGauge.max;
export const GAUGE_GAIN = battle.linkGauge.perResolvedTurn;
/** v4.1: the final battle starts with the gauge half full (the plan key), so the first link can be used on turn 3. */
export const GAUGE_FINAL_START: number = (battle.linkGauge as { finalStart?: number }).finalStart ?? 0;

export type ActKind = 'attack' | 'special' | 'guard' | 'interrupt' | 'firstAid' | 'link';
export interface Act { kind: ActKind; /** link: the recipe id (both members' actions are used) */ link?: string }

export interface Fighter { id: MonsterId; hp: number; max: number; shield: number; guard: boolean }
export interface BattleState {
  stage: string;
  mode: 'initial' | 'final';
  boss: { id: BossId; name: string; hp: number; max: number; barrier: boolean };
  party: Fighter[];
  turn: number; // 0-based
  /** index of the boss move this turn (telegraphed) */
  moveIndex: number;
  /** party index the single attack will hit (shown before choosing) */
  target: number | null;
  gauge: number;
  firstAidLeft: number;
  /** voltreis: charge happened and was interrupted → the next burst is weak */
  weakened: boolean;
  log: string[];
  result: null | 'win' | 'lose' | 'retreat';
  /** what helped / hurt (for the retry hint) */
  missedInterrupt: number;
  unguardedAoE: number;
}

export function bossMove(s: BattleState): BossMove {
  const def = bossForStage(s.stage);
  return def.moves[s.moveIndex % def.moves.length];
}
const alive = (s: BattleState) => s.party.map((f, i) => [f, i] as const).filter(([f]) => f.hp > 0);

/** Pick the telegraphed target for single attacks: rotate through living members (deterministic). */
function pickTarget(s: BattleState): number | null {
  const m = bossMove(s);
  if (m.type !== 'single') return null;
  const a = alive(s);
  if (!a.length) return null;
  return a[s.turn % a.length][1];
}

export function startBattle(stage: string, mode: 'initial' | 'final', party: MonsterId[]): BattleState {
  const def = bossForStage(stage);
  const s: BattleState = {
    stage, mode,
    boss: { id: def.id, name: def.name, hp: def.hp, max: def.hp, barrier: mode === 'initial' },
    party: party.slice(0, PARTY_MAX).map((id) => ({ id, hp: B.hp, max: B.hp, shield: 0, guard: false })),
    turn: 0, moveIndex: 0, target: null, gauge: mode === 'final' ? GAUGE_FINAL_START : 0, firstAidLeft: B.firstAid.maxUsesPerBattle, weakened: false,
    log: [], result: null, missedInterrupt: 0, unguardedAoE: 0,
  };
  s.target = pickTarget(s);
  return s;
}

/** Links usable now: both members in the party, alive, discovered (techs) and gauge full. */
export function usableLinks(s: BattleState, techs: string[]): LinkDef[] {
  if (s.gauge < GAUGE_MAX) return [];
  const ids = alive(s).map(([f]) => f.id as string);
  return LINKS.filter((l) => techs.includes(l.id) && l.monsters.every((m) => ids.includes(m)));
}

export function actLabel(id: MonsterId, a: Act): string {
  switch (a.kind) {
    case 'attack': return 'こうげき';
    case 'special': return SPECIALS[id]?.name ?? '専門技';
    case 'guard': return 'ぼうぎょ';
    case 'interrupt': return 'じゃまする';
    case 'firstAid': return '応急手当て';
    case 'link': return LINKS.find((l) => l.id === a.link)?.battleMove ?? 'ミラリンク';
  }
}
/** Short preview shown before choosing (effect, target, cost). */
export function actPreview(id: MonsterId, a: Act): string {
  const sp = SPECIALS[id];
  switch (a.kind) {
    case 'attack': return `ボスに ${B.normalDamage} ダメージ`;
    case 'guard': return `このターン受けるダメージを ${Math.round(B.guardDamageMultiplier * 100)}% に`;
    case 'interrupt': return `回復・蓄電を止める（ダメージ ${B.universalInterrupt.damage}）`;
    case 'firstAid': return `いちばん弱っている仲間を ${B.firstAid.heal} 回復（1戦 ${B.firstAid.maxUsesPerBattle} 回まで）`;
    case 'special':
      if (!sp) return '';
      if (sp.effect === 'interrupt') return `回復・蓄電を止めて ${B.normalDamage} ダメージ`;
      if (sp.effect === 'shield') return `全員に ${sp.amount} のバリア（このターン）`;
      if (sp.effect === 'heal') return `いちばん弱っている仲間を ${sp.amount} 回復`;
      return `ボスに ${sp.amount} ダメージ`;
    case 'link': {
      const l = LINKS.find((x) => x.id === a.link);
      return (l?.battleEffects ?? []).map((e) => (e.type === 'damage' ? `${e.amount}ダメージ` : e.type === 'interrupt' ? '妨害' : e.type === 'shieldAll' ? `全員バリア${e.amount}` : `全員回復${e.amount}`)).join('・') + '（2体の行動を使う）';
    }
  }
}

/**
 * Resolve one turn. acts[i] is the action of party[i] (KO members are ignored).
 * For a link, put {kind:'link', link} on BOTH members (the second one is ignored).
 */
export function resolveTurn(prev: BattleState, acts: (Act | undefined)[]): BattleState {
  const s: BattleState = structuredClone(prev);
  if (s.result) return s;
  const move = bossMove(s);
  const log: string[] = [];
  const living = alive(s);
  let interrupt = false;
  let dmg = 0;
  const heals: number[] = [];
  let shieldAll = 0;
  let linkUsed: LinkDef | undefined;
  // --- collect (guard first)
  for (const [f, i] of living) {
    f.guard = false; f.shield = 0;
    if (acts[i]?.kind === 'guard') { f.guard = true; log.push(`${name(f.id)}は ぼうぎょ！`); }
  }
  for (const [f, i] of living) {
    const a = acts[i];
    if (!a) continue;
    if (a.kind === 'link' && !linkUsed && s.gauge >= GAUGE_MAX) {
      const l = LINKS.find((x) => x.id === a.link);
      if (l && l.monsters.includes(f.id) && l.monsters.every((m) => living.some(([g]) => g.id === m))) {
        linkUsed = l;
        log.push(`ミラリンク「${l.battleMove}」！（${l.technology}）`);
        for (const e of l.battleEffects) {
          if (e.type === 'interrupt') interrupt = true;
          if (e.type === 'damage') dmg += e.amount;
          if (e.type === 'shieldAll') shieldAll = Math.max(shieldAll, e.amount);
          if (e.type === 'healAll') for (const [, j] of living) heals.push(j, e.amount);
        }
      }
      continue;
    }
    if (a.kind === 'link') continue;
    if (linkUsed && linkUsed.monsters.includes(f.id)) continue; // both actions are used by the link
    const sp = SPECIALS[f.id];
    if (a.kind === 'interrupt') { interrupt = true; dmg += B.universalInterrupt.damage; log.push(`${name(f.id)}が じゃまをした！`); }
    if (a.kind === 'attack') dmg += B.normalDamage;
    if (a.kind === 'firstAid' && s.firstAidLeft > 0) { s.firstAidLeft--; heals.push(weakest(s), B.firstAid.heal); log.push('応急手当てを使った！'); }
    if (a.kind === 'special' && sp) {
      log.push(`${name(f.id)}の「${sp.name}」！`);
      if (sp.effect === 'interrupt') { interrupt = true; dmg += B.normalDamage; }
      if (sp.effect === 'shield') shieldAll = Math.max(shieldAll, sp.amount);
      if (sp.effect === 'heal') heals.push(weakest(s), sp.amount);
      if (sp.effect === 'damage') dmg += sp.amount;
    }
  }
  // --- interrupt
  const blockable = move.type === 'heal' || move.type === 'charge';
  let blocked = false;
  if (interrupt && blockable) { blocked = true; log.push(`${s.boss.name}の「${move.label}」を止めた！`); }
  if (blockable && !interrupt) s.missedInterrupt++;
  // --- heal / shield
  for (let k = 0; k < heals.length; k += 2) { const f = s.party[heals[k]]; if (f && f.hp > 0) f.hp = Math.min(f.max, f.hp + heals[k + 1]); }
  if (shieldAll) for (const [f] of living) f.shield = shieldAll;
  // --- damage
  if (dmg > 0) {
    if (s.boss.barrier) log.push(`バリアにはね返された！ ${s.boss.name}にダメージが通らない……`);
    else { s.boss.hp = Math.max(0, s.boss.hp - dmg); log.push(`${s.boss.name}に ${dmg} ダメージ！`); }
  }
  if (s.boss.hp <= 0) { s.result = 'win'; s.log = [...s.log, ...log, `${s.boss.name}をしずめた！`]; return s; }
  // --- boss
  const hit = (f: Fighter, raw: number) => {
    let d = f.guard ? Math.round(raw * B.guardDamageMultiplier) : raw;
    const absorbed = Math.min(f.shield, d);
    f.shield -= absorbed; d -= absorbed;
    if (s.mode === 'initial') d = Math.min(d, f.hp - 1); // the first trial never knocks anyone out (lossless)
    f.hp = Math.max(0, f.hp - d);
    return d;
  };
  if (move.type === 'heal' && !blocked) { s.boss.hp = Math.min(s.boss.max, s.boss.hp + (move.amount ?? 0)); log.push(`${s.boss.name}の「${move.label}」！ ${move.amount} 回復した`); }
  if (move.type === 'charge') { s.weakened = blocked; log.push(blocked ? '蓄電を止めた！ 次の「雷鳴」は弱くなる' : `${s.boss.name}は 電気をためた……！`); }
  if (move.type === 'single') {
    let t = s.target;
    if (t === null || s.party[t].hp <= 0) t = alive(s)[0]?.[1] ?? null; // retarget if KO
    if (t !== null) { const d = hit(s.party[t], move.damage ?? 0); log.push(`${s.boss.name}の「${move.label}」！ ${name(s.party[t].id)}に ${d} ダメージ`); }
  }
  if (move.type === 'all') {
    const raw = move.ifChargeInterrupted !== undefined && s.weakened ? move.ifChargeInterrupted : (move.damage ?? 0);
    if (living.some(([f]) => !f.guard && f.shield === 0)) s.unguardedAoE++;
    for (const [f] of alive(s)) hit(f, raw);
    log.push(`${s.boss.name}の「${move.label}」！ 全員に ${raw} の攻撃`);
    if (move.ifChargeInterrupted !== undefined) s.weakened = false;
  }
  for (const f of s.party) { f.shield = 0; f.guard = false; }
  // --- end of turn
  s.gauge = linkUsed ? 0 : Math.min(GAUGE_MAX, s.gauge + GAUGE_GAIN);
  s.turn++;
  s.moveIndex++;
  if (!alive(s).length) s.result = 'lose';
  else if (s.mode === 'initial' && s.turn >= battle.initialTrial.maxTurns) { s.result = 'retreat'; log.push(battle.initialTrial.retreatText); }
  s.target = pickTarget(s);
  s.log = [...s.log, ...log].slice(-30);
  return s;
}

function weakest(s: BattleState): number {
  let best = -1;
  s.party.forEach((f, i) => { if (f.hp > 0 && (best < 0 || f.hp / f.max < s.party[best].hp / s.party[best].max)) best = i; });
  return Math.max(0, best);
}
const NAMES: Record<string, string> = { tech: 'テックモン', agri: 'アグリモン', ener: 'エネルモン', logi: 'ロジモン', aqua: 'アクアモン', seed: 'シードモン', dro: 'ドロモン', friz: 'フリズモン', gear: 'ギアモン', coin: 'コインモン', cure: 'キュアモン', link: 'リンクモン' };
const name = (id: string) => NAMES[id] ?? id;

/** One-line hint after a defeat (pack retryHintRules). */
export function retryHint(s: BattleState): string {
  if (s.missedInterrupt > 0) return '回復や蓄電の予告が出たら「じゃまする」や妨害の専門技を試そう。';
  if (s.unguardedAoE > 1) return '全体攻撃の予告が出たら、ぼうぎょやバリアで守ろう。';
  return 'HPが減ったら、回復の専門技や応急手当てを使おう。';
}

/** A simple sensible policy (used by tests and the "おまかせ" button): interrupt heal/charge, guard big AoE, heal when low. */
export function autoActs(s: BattleState, techs: string[] = []): Act[] {
  const move = bossMove(s);
  const acts: Act[] = s.party.map(() => ({ kind: 'attack' }));
  const living = alive(s);
  const links = usableLinks(s, techs);
  if (links.length) {
    const l = links[0];
    for (const [f, i] of living) if (l.monsters.includes(f.id)) acts[i] = { kind: 'link', link: l.id };
  }
  const free = () => living.filter(([, i]) => acts[i].kind === 'attack');
  if (move.type === 'heal' || move.type === 'charge') {
    const sp = free().find(([f]) => SPECIALS[f.id]?.effect === 'interrupt') ?? free()[0];
    if (sp && !acts.some((a) => a.kind === 'link' && LINKS.find((l) => l.id === a.link)?.battleEffects.some((e) => e.type === 'interrupt'))) acts[sp[1]] = SPECIALS[sp[0].id]?.effect === 'interrupt' ? { kind: 'special' } : { kind: 'interrupt' };
  }
  const low = living.filter(([f]) => f.hp <= 45);
  if (low.length) {
    const healer = free().find(([f]) => SPECIALS[f.id]?.effect === 'heal');
    if (healer) acts[healer[1]] = { kind: 'special' };
    else if (s.firstAidLeft > 0 && free()[0]) acts[free()[0][1]] = { kind: 'firstAid' };
  }
  if (move.type === 'all') {
    const shielder = free().find(([f]) => SPECIALS[f.id]?.effect === 'shield');
    if (shielder) acts[shielder[1]] = { kind: 'special' };
    else for (const [f, i] of free()) if (f.hp <= (move.damage ?? 0) + 15) acts[i] = { kind: 'guard' };
  }
  if (move.type === 'single' && s.target !== null && acts[s.target].kind === 'attack' && s.party[s.target].hp <= (move.damage ?? 0) + 5) acts[s.target] = { kind: 'guard' };
  for (const [f, i] of free()) if (SPECIALS[f.id]?.effect === 'damage') acts[i] = { kind: 'special' };
  return acts;
}

/**
 * v4.1 hint: reasons first (what the boss will do and why each choice helps). The player decides;
 * the hint panel can fill the moves only when the player presses 「ヒントどおりに入れる」.
 */
export function turnAdvice(s: BattleState, techs: string[] = []): string[] {
  const move = bossMove(s);
  const out: string[] = [];
  const living = alive(s);
  if (move.type === 'heal' || move.type === 'charge') out.push(`ボスは次に「${move.label}」。${move.type === 'heal' ? '回復' : '力をためる'}のを止めるには、だれか1体が「じゃまする」（または止める専門技）を使うといいよ。`);
  if (move.type === 'all') out.push(`ボスは次に全体こうげき（${move.damage ?? '?'}）。HPが少ない仲間は「ぼうぎょ」。全員にバリアを張れる専門技があれば、それがいちばん。`);
  if (move.type === 'single' && s.target !== null) {
    const t = s.party[s.target];
    out.push(`ボスのねらいは ${MONSTER_NAME[t.id] ?? t.id}（${move.damage ?? '?'} ダメージ）。${t.hp <= (move.damage ?? 0) + 5 ? 'このままだとたおれるので「ぼうぎょ」させよう。' : 'まだHPに余裕があるので、こうげきに回してもだいじょうぶ。'}`);
  }
  const low = living.filter(([f]) => f.hp <= 45);
  if (low.length) out.push(`HPが少ない仲間がいる（${low.map(([f]) => MONSTER_NAME[f.id] ?? f.id).join('・')}）。回復の専門技か「応急手当て」（のこり ${s.firstAidLeft} 回）。`);
  const links = usableLinks(s, techs);
  if (links.length) out.push(`ミラリンクのゲージが満タン！ 連携技「${links[0].battleMove}」が使える（2体の行動を使う）。`);
  else if (s.gauge < GAUGE_MAX) out.push(`ミラリンクのゲージ ${s.gauge}/${GAUGE_MAX}（1ターンで +${GAUGE_GAIN}）。満タンで、研究所で発見した技術の連携技が使える。`);
  out.push('のこりの仲間は「こうげき」や、ダメージの専門技でボスのHPをへらそう。');
  return out;
}
