// Boss battles (pack battle.json, provisional tuning). Pure, deterministic, unit tested.
// Turn: the boss telegraphs its next move (and real target) → the player picks one action per Miramon →
// resolution order guard → interrupt → heal/shield → damage → boss. Max 3 Miramon. No randomness.
import battle from '../../data/pack/battle.json';
import links from '../../data/pack/miralinks.json';
import type { MonsterId } from '../types';
import monstersJson from '../../data/monsters.json';
import { V6_BOSSES, V6_GIMMICK, V6_OBJECTIVES, V6_WEAK } from '../v6/bosses6';
const MONSTER_NAME: Record<string, string> = Object.fromEntries((monstersJson as { monsters: { id: string; name: string }[] }).monsters.map((m) => [m.id, m.name]));

export const BATTLE = battle;
export type BossId = 'grantor' | 'sandrain' | 'voltreis' | 'dusttide' | 'stopgear' | 'mistcall' | 'stormguard' | 'centralcore';
export interface BossMove { id: string; label: string; telegraph: string; type: 'single' | 'heal' | 'all' | 'charge'; damage?: number; amount?: number; ifChargeInterrupted?: number }
export interface BossDef { id: BossId; stage: string; name: string; hp: number; art: string; moves: BossMove[] }
export const BOSSES = [...(battle.bosses as BossDef[]), ...V6_BOSSES];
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

export type ActKind = 'attack' | 'special' | 'guard' | 'interrupt' | 'firstAid' | 'link' | 'analyze' | 'work';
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
  // ---- v5 (final battles only): region objective, analysis, move reading
  obj?: Objective;
  /** turns left in which the next moves are visible (analysis) */
  analyzed?: number;
  /** the boss weakness is known (analysis or the region investigation) */
  weakKnown?: boolean;
  /** the player predicted this turn's move (the telegraph is shown after a prediction) */
  predicted?: boolean;
  reads?: { tries: number; right: number };
  /** how the battle was won: hp / flow / clean / storm */
  winBy?: string;
  // ---- v5.1: the region investigation lets the child see the next move without guessing (prediction is optional)
  foresight?: boolean;
  /** the facility support from the approved plan has been used (once per battle) */
  supportUsed?: boolean;
  // ---- v6: the boss's guard breaks only when the region objective is done; then one short finish wins.
  guardBroken?: boolean;
  /** HP reached 0 before the objective: the boss staggered, but the obstacle is still there (said once) */
  staggered?: boolean;
}
export interface ObjNode { id: string; label: string; need: string; roles: string[]; work: number; goal: number }
export interface Objective { kind: 'flow' | 'clean' | 'grid'; title: string; text: string; winText?: string; nodes?: ObjNode[]; meter?: number; goal?: number; turnsGoal?: number; power?: Record<string, number> }
/** v5: what each region's final battle is about (there is more than one way to win). */
export function objectiveFor(stage: string): Objective {
  if (V6_OBJECTIVES[stage]) return structuredClone(V6_OBJECTIVES[stage]);
  if (stage === 'stage01') return { kind: 'flow', title: '食べ物の流れを取りもどせ', text: 'ツルが畑・倉庫・市場をふさいでいる。合う専門の力で「仕事」をすると、ツルがほどける。3か所ともほどくと流れがもどり、グラントルはしずまる。', nodes: [
    { id: 'field', label: '畑', need: '水・育てる・機械の力', roles: ['agri', 'aqua', 'seed', 'tech', 'dro', 'ener'], work: 0, goal: 2 },
    { id: 'store', label: '倉庫', need: '冷やす・電気の力', roles: ['friz', 'ener', 'tech', 'gear'], work: 0, goal: 2 },
    { id: 'market', label: '市場', need: '運ぶ・お金の力', roles: ['logi', 'coin', 'friz', 'link'], work: 0, goal: 2 },
  ] };
  if (stage === 'stage02') return { kind: 'clean', title: '川の水をすみわたらせろ', text: 'サンドレインが砂で川をにごらせる（毎ターン −10）。浄水や点検の力で「仕事」をすると、水がきれいになる。100 になると、サンドレインは力を失う。', meter: 30, goal: 100, power: { aqua: 30, cure: 30, gear: 20, dro: 20, tech: 20, link: 15, agri: 10, seed: 10 } };
  return { kind: 'grid', title: '病院の電気を守って、嵐をのりきれ', text: 'ボルトレイスが電気をうばう（毎ターン −10、蓄電を止めないと次の雷で −25）。発電や送電の力で「仕事」をすると電気がもどる。8ターン守りきると嵐が去る。', meter: 70, goal: 100, turnsGoal: 8, power: { ener: 30, link: 25, gear: 25, aqua: 20, coin: 15, tech: 15, cure: 10 } };
}
/** Weak to (when the weakness is known, these monsters' specialty moves deal ×1.5). */
export const WEAK: Record<string, string[]> = { stage01: ['friz', 'logi', 'seed'], stage02: ['aqua', 'cure', 'gear'], stage03: ['aqua', 'link', 'gear'], ...V6_WEAK };
export const WEAK_TEXT: Record<string, string> = {
  stage01: 'グラントルは「流れが止まったところ」から力をすっている。冷やす・運ぶ・品種の力（フリズモン・ロジモン・シードモン）の専門技が よくきく。',
  stage02: 'サンドレインはにごった水から力をすっている。浄水・衛生・修理の力（アクアモン・キュアモン・ギアモン）の専門技が よくきく。',
  stage03: 'ボルトレイスは電気のかたよりから力をすっている。水力・送電・風車の力（アクアモン・リンクモン・ギアモン）の専門技が よくきく。弱点がわかるまでは、こうげきが半分しか通らない。',
};
/** Can this monster do useful objective work? */
export function canWork(s: BattleState, id: string): boolean {
  const o = s.obj;
  if (!o) return false;
  if (o.nodes) return o.nodes.some((n) => n.work < n.goal && n.roles.includes(id));
  return (o.power?.[id] ?? 0) > 0;
}
/** v5: predict the boss's move this turn. Reveals the telegraph; a right reading fills the link gauge a little. */
export function readMove(prev: BattleState, moveId: string): BattleState {
  const s: BattleState = structuredClone(prev);
  if (s.predicted || s.result) return s;
  s.predicted = true;
  const r = (s.reads ??= { tries: 0, right: 0 });
  r.tries++;
  if (bossMove(s).id === moveId) { r.right++; s.gauge = Math.min(GAUGE_MAX, s.gauge + 10); s.log = [...s.log, '読みが当たった！ 連携ゲージ +10'].slice(-30); }
  else s.log = [...s.log, `読みははずれ。本当は「${bossMove(s).label}」`].slice(-30);
  return s;
}
/** Is the telegraph visible now? (initial trial: always; final: after a prediction or while analyzed) */
export const telegraphVisible = (s: BattleState) => s.mode === 'initial' || !s.obj || !!s.foresight || !!s.predicted || (s.analyzed ?? 0) > 0;
/** v5.1: use the facilities of the approved plan once (does not use a turn; never wins by itself). */
export function applySupport(prev: BattleState, sup: { label: string; nodes?: string[]; meter?: number }): BattleState {
  const s: BattleState = structuredClone(prev);
  if (s.supportUsed || s.result || !s.obj) return s;
  s.supportUsed = true;
  const o = s.obj;
  // v6: a role that nobody in the team can do is covered completely by the approved facility; otherwise it helps by one step
  const ids = alive(s).map(([f]) => f.id as string);
  if (sup.nodes && o.nodes) for (const n of o.nodes) {
    if (!sup.nodes.includes(n.id)) continue;
    if (!n.roles.some((r) => ids.includes(r))) n.work = n.goal;
    else if (n.work < n.goal - 1) n.work++;
  }
  if (sup.meter && o.meter !== undefined) o.meter = Math.min((o.goal ?? 100) - 1, o.meter + sup.meter);
  s.log = [...s.log, `設備の支援：${sup.label}`].slice(-30);
  return s;
}
/** The boss's next moves (shown while analyzed). */
export function nextMoves(s: BattleState, n = 3): BossMove[] {
  const def = bossForStage(s.stage);
  return Array.from({ length: n }, (_, i) => def.moves[(s.moveIndex + i) % def.moves.length]);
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

export function startBattle(stage: string, mode: 'initial' | 'final', party: MonsterId[], opts: { v5?: boolean; weakKnown?: boolean; foresight?: boolean } = {}): BattleState {
  const def = bossForStage(stage);
  const v5 = mode === 'final' && opts.v5 !== false;
  const s: BattleState = {
    stage, mode,
    boss: { id: def.id, name: def.name, hp: def.hp, max: def.hp, barrier: mode === 'initial' },
    party: party.slice(0, PARTY_MAX).map((id) => ({ id, hp: B.hp, max: B.hp, shield: 0, guard: false })),
    turn: 0, moveIndex: 0, target: null, gauge: mode === 'final' ? GAUGE_FINAL_START : 0, firstAidLeft: B.firstAid.maxUsesPerBattle, weakened: false,
    log: [], result: null, missedInterrupt: 0, unguardedAoE: 0,
    ...(v5 ? { obj: objectiveFor(stage), analyzed: 0, weakKnown: !!opts.weakKnown, predicted: false, reads: { tries: 0, right: 0 }, ...(opts.foresight ? { foresight: true } : {}) } : {}),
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
    case 'analyze': return 'ぶんせき';
    case 'work': return '専門の仕事';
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
    case 'analyze': return `弱点と次の3つの行動がわかる${id === 'tech' || id === 'dro' ? '（得意なので連携ゲージ +25）' : ''}`;
    case 'work': return '地域の目的を進める（合う力のときだけ）';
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
  if (prev.guardBroken && !prev.result) return finishBattle(prev); // v6: after the guard broke, any action is the finish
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
  const work: string[] = [];
  let weakDmg = 0;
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
    if (a.kind === 'analyze') {
      s.analyzed = 3;
      if (!s.weakKnown) log.push(`${name(f.id)}が分析した！ 弱点がわかった`);
      else log.push(`${name(f.id)}が分析した！ 次の行動が見える`);
      s.weakKnown = true;
      if (f.id === 'tech' || f.id === 'dro') s.gauge = Math.min(GAUGE_MAX, s.gauge + 25);
    }
    if (a.kind === 'work') work.push(f.id);
    if (a.kind === 'firstAid' && s.firstAidLeft > 0) { s.firstAidLeft--; heals.push(weakest(s), B.firstAid.heal); log.push('応急手当てを使った！'); }
    if (a.kind === 'special' && sp) {
      log.push(`${name(f.id)}の「${sp.name}」！`);
      if (sp.effect === 'interrupt') { interrupt = true; dmg += B.normalDamage; }
      if (sp.effect === 'shield') shieldAll = Math.max(shieldAll, sp.amount);
      if (sp.effect === 'heal') heals.push(weakest(s), sp.amount);
      if (sp.effect === 'damage') { dmg += sp.amount; if (s.weakKnown && WEAK[s.stage]?.includes(f.id)) weakDmg += Math.round(sp.amount * 0.5); }
      else if (s.weakKnown && WEAK[s.stage]?.includes(f.id)) weakDmg += 12; // weak-type support moves also hit the weak point a little
    }
  }
  dmg += weakDmg;
  if (weakDmg) log.push(`弱点をついた！ +${weakDmg}`);
  // --- v5 objective work
  const o = s.obj;
  if (o && work.length) {
    for (const id of work) {
      if (o.nodes) {
        const n = o.nodes.find((x) => x.work < x.goal && x.roles.includes(id));
        if (n) { n.work++; log.push(`${name(id)}が${n.label}で仕事をした！${n.work >= n.goal ? `${n.label}のツルがほどけた！` : ''}`); }
        else log.push(`${name(id)}の力は、ここでは合わなかった`);
      } else {
        const p = o.power?.[id] ?? 0;
        if (p) { o.meter = Math.min(o.goal ?? 100, (o.meter ?? 0) + p); log.push(`${name(id)}の仕事で ${o.kind === 'clean' ? '水がきれいに' : '電気がもどった'}（+${p}）`); }
        else log.push(`${name(id)}の力は、ここでは合わなかった`);
      }
    }
  }
  if (o?.nodes && o.nodes.every((n) => n.work >= n.goal)) return breakGuard(s, log, 'flow');
  if (o?.kind === 'clean' && (o.meter ?? 0) >= (o.goal ?? 100)) return breakGuard(s, log, 'clean');
  // defense: the boss is hard to hurt while the region problem is not addressed
  if (o && dmg > 0) {
    const sealed = o.nodes ? o.nodes.filter((n) => n.work < n.goal).length : 0;
    const halve = o.nodes ? sealed >= 2 : o.kind === 'clean' ? (o.meter ?? 0) < 50 : !s.weakKnown;
    if (halve) { dmg = Math.floor(dmg / 2); log.push(o.nodes ? 'ツルの守りで、ダメージが半分になった' : o.kind === 'clean' ? 'にごった砂の体で、ダメージが半分になった' : '帯電していて、ダメージが半分になった（弱点を分析しよう）'); }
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
    else { s.boss.hp = Math.max(o ? 1 : 0, s.boss.hp - dmg); log.push(`${s.boss.name}に ${dmg} ダメージ！`); }
  }
  // v6: with a region objective, HP alone never wins — the boss staggers, but the obstacle stays until the objective is done
  if (o && s.boss.hp <= 1 && !s.staggered) { s.staggered = true; log.push(`${s.boss.name}はひるんだ！ でも「${o.title}」がまだ終わっていない。HP をへらすだけでは止まらない`); }
  if (s.boss.hp <= 0) { s.result = 'win'; s.winBy = 'hp'; s.log = [...s.log, ...log, `${s.boss.name}をしずめた！`]; return s; }
  // --- boss
  const hit = (f: Fighter, raw: number) => {
    let d = f.guard ? Math.round(raw * B.guardDamageMultiplier) : raw;
    const absorbed = Math.min(f.shield, d);
    f.shield -= absorbed; d -= absorbed;
    if (s.mode === 'initial') d = Math.min(d, f.hp - 1); // the first trial never knocks anyone out (lossless)
    f.hp = Math.max(0, f.hp - d);
    return d;
  };
  if (move.type === 'heal' && !blocked) {
    const extra = o && (o.nodes ? o.nodes.some((n) => n.work < n.goal) : o.kind === 'clean' && (o.meter ?? 0) < 50) ? 20 : 0;
    s.boss.hp = Math.min(s.boss.max, s.boss.hp + (move.amount ?? 0) + extra);
    log.push(`${s.boss.name}の「${move.label}」！ ${(move.amount ?? 0) + extra} 回復した`);
    if (o?.kind === 'clean') o.meter = Math.max(0, (o.meter ?? 0) - 20);
  }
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
  if (o?.kind === 'clean') o.meter = Math.max(0, (o.meter ?? 0) - 10);
  if (o?.kind === 'grid') {
    o.meter = Math.max(0, (o.meter ?? 0) - 10 - (move.type === 'all' && move.ifChargeInterrupted !== undefined && !prev.weakened ? 25 : 0));
    if (o.meter <= 0) { s.result = 'lose'; s.log = [...s.log, ...log, '病院の電気が止まってしまった……。予備電源に切りかえて、もう一度作戦を立てよう'].slice(-30); return s; }
  }
  // --- end of turn
  s.gauge = linkUsed ? 0 : Math.min(GAUGE_MAX, s.gauge + GAUGE_GAIN);
  s.turn++;
  s.moveIndex++;
  if (!alive(s).length) s.result = 'lose';
  else if (o?.kind === 'grid' && s.turn >= (o.turnsGoal ?? 8)) return breakGuard(s, log, 'storm');
  s.predicted = false;
  if (s.analyzed) s.analyzed = Math.max(0, s.analyzed - 1);
  else if (s.mode === 'initial' && s.turn >= battle.initialTrial.maxTurns) { s.result = 'retreat'; log.push(V6_GIMMICK[s.stage] ? `${V6_GIMMICK[s.stage].name}に対応できない……。いったん引いて、町を調べよう` : battle.initialTrial.retreatText); }
  else if (s.mode === 'initial' && V6_GIMMICK[s.stage]) log.push(`${V6_GIMMICK[s.stage].name}：${V6_GIMMICK[s.stage].text}`);
  s.target = pickTarget(s);
  s.log = [...s.log, ...log].slice(-30);
  return s;
}

/** v6: the objective is done → the guard breaks (the boss does not act this turn). The finish is one more button. */
function breakGuard(s: BattleState, log: string[], by: string): BattleState {
  s.guardBroken = true;
  s.winBy = by;
  s.boss.barrier = false;
  s.log = [...s.log, ...log, `${s.boss.name}の守りがとけた！ 「しあげ」でしずめよう`].slice(-30);
  return s;
}
/** v6: the short finish after the guard broke (any member). */
export function finishBattle(prev: BattleState): BattleState {
  const s: BattleState = structuredClone(prev);
  if (!s.guardBroken || s.result) return s;
  s.boss.hp = 0;
  s.result = 'win';
  const t = s.obj?.winText ?? WIN_TEXT[s.winBy ?? ''] ?? `${s.boss.name}をしずめた！`;
  s.log = [...s.log, 'みんなの力を合わせた「しあげ」！', t].slice(-30);
  return s;
}
const WIN_TEXT: Record<string, string> = { flow: '食べ物の流れがもどった！ グラントルは しずかな大地にもどっていった', clean: '川の水がすみわたった！ サンドレインは力を失った', storm: '病院の電気を守りきった！ 嵐が去り、ボルトレイスは山へ帰っていった' };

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
  // v5: analyse once (weakness), then put members whose specialty fits on the region objective
  if (s.obj) {
    if (!s.weakKnown) { const an = free().find(([f]) => f.id === 'tech' || f.id === 'dro') ?? (s.stage === 'stage03' ? free()[0] : undefined); if (an) acts[an[1]] = { kind: 'analyze' }; }
    const planned: Record<string, number> = {};
    for (const [f, i] of free()) {
      if (!canWork(s, f.id)) continue;
      if (s.obj.nodes) {
        const n = s.obj.nodes.find((x) => x.work + (planned[x.id] ?? 0) < x.goal && x.roles.includes(f.id));
        if (!n) continue;
        planned[n.id] = (planned[n.id] ?? 0) + 1;
      }
      acts[i] = { kind: 'work' };
    }
  }
  for (const [f, i] of free()) if (SPECIALS[f.id]?.effect === 'damage' || (s.weakKnown && WEAK[s.stage]?.includes(f.id) && SPECIALS[f.id])) acts[i] = { kind: 'special' };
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
  if (s.obj) {
    if (!s.weakKnown) out.push('まだ弱点がわかっていない。だれか1体が「ぶんせき」すると、弱点と次の行動が見える（テックモン・ドロモンは得意）。');
    const fit = living.filter(([f]) => canWork(s, f.id)).map(([f]) => MONSTER_NAME[f.id] ?? f.id);
    out.push(`地域の目的「${s.obj.title}」：${fit.length ? `${fit.join('・')}の「専門の仕事」が合う。` : '今のメンバーには合う仕事がない。HPをへらす作戦に切りかえよう。'}`);
  }
  out.push('のこりの仲間は「こうげき」や、ダメージの専門技でボスのHPをへらそう。');
  return out;
}
