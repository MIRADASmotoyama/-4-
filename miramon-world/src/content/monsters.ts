import monstersJson from '../data/monsters.json';
import type { MonsterDef, MonsterId } from '../core/types';

export const MONSTERS: MonsterDef[] = monstersJson.monsters as MonsterDef[];
export const MONSTER_MAP: Record<MonsterId, MonsterDef> = Object.fromEntries(MONSTERS.map((m) => [m.id, m])) as Record<MonsterId, MonsterDef>;

export function monster(id: MonsterId): MonsterDef {
  return MONSTER_MAP[id];
}

/** Attribute → UI color + icon key (design tokens). */
export const ATTR_STYLE: Record<string, { color: string; light: string; icon: string; short: string }> = {
  技術: { color: '#2f7fe0', light: '#dcecff', icon: 'gear', short: 'ぎじゅつ' },
  '農業・食品': { color: '#3fa34d', light: '#e2f5dc', icon: 'leaf', short: 'のうぎょう' },
  エネルギー: { color: '#e9a300', light: '#fff2c6', icon: 'bolt', short: 'エネルギー' },
  '物流・流通': { color: '#e0733a', light: '#ffe6d6', icon: 'box', short: 'ぶつりゅう' },
  水: { color: '#1fa7d8', light: '#d8f3ff', icon: 'drop', short: 'みず' },
  '品種・研究': { color: '#d861a8', light: '#ffe3f2', icon: 'flower', short: 'けんきゅう' },
  '技術・農業': { color: '#3a9bb0', light: '#d9f4f6', icon: 'drone', short: 'スマート農業' },
  '冷却・保存': { color: '#4f86d9', light: '#e1ecff', icon: 'snow', short: 'ほぞん' },
  '製造・機械': { color: '#8a6fc9', light: '#ece4ff', icon: 'wrench', short: 'ものづくり' },
  金融: { color: '#c99a1c', light: '#fff3cf', icon: 'coin', short: 'おかね' },
  '医療・健康': { color: '#e46a8c', light: '#ffe2ea', icon: 'heart', short: 'いりょう' },
  '通信・情報': { color: '#3b6fd6', light: '#dfe8ff', icon: 'signal', short: 'つうしん' },
};

export const EXP_TABLE = [0, 0, 20, 50, 90, 140, 200, 270, 350, 440, 540, 650, 770, 900, 1040, 1200];

export function levelForExp(exp: number): number {
  let lv = 1;
  for (let i = 1; i < EXP_TABLE.length; i++) if (exp >= EXP_TABLE[i]) lv = i;
  return Math.min(lv, EXP_TABLE.length - 1);
}

/** Evolution conditions (provisional design). Evolution unlocks a new project skill. */
export interface EvoCondition {
  level: number;
  item?: string;
  flag?: string;
  flagLabel?: string;
}
export const EVO_RULES: Record<2 | 3, EvoCondition> = {
  2: { level: 5, flag: 'stage01.cleared', flagLabel: 'グリーンランドの課題を解決する' },
  3: { level: 10, item: 'mira_crystal', flag: 'stage02.cleared', flagLabel: 'アクアバレーの課題を解決する' },
};

/** Which evolved-form artwork actually exists. Unavailable forms are shown as "制作中". */
export const FORM_ART: Partial<Record<MonsterId, number[]>> = {
  tech: [2, 3], // テックギア（2026-11-30）／テックカイザー（AssetPack_03）
  // 第2形態：MIRAMON_OfficialStyle_Evolution_01（2026-12-02、正式原画に合わせて ChatGPT が修正。比較：docs/asset-import/2026-12-02_evolution01_comparison.jpg）
  // 第3形態：AssetPack_03（2026-11-30）
  agri: [2, 3],
  ener: [2],
  logi: [2, 3],
  aqua: [2, 3],
  seed: [2],
  friz: [2],
};

export function monsterImage(id: MonsterId, form = 1): string {
  const forms = FORM_ART[id] ?? [];
  if (form > 1 && forms.includes(form)) return `assets/monsters/${id}_${form}.png`;
  return `assets/monsters/${id}.png`;
}

export function hasFormArt(id: MonsterId, form: number) {
  return form === 1 || (FORM_ART[id] ?? []).includes(form);
}
