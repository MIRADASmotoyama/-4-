// Characters (people). Portrait = full-body art, sprite = map sprite.
export interface CharacterDef {
  id: string;
  name: string;
  role: string;
  portrait: string; // asset path
  sprite?: string; // map sprite (falls back to portrait)
  color: string; // name plate color
}

const P = (f: string) => `assets/chars/${f}.webp`;

export const CHARACTERS: Record<string, CharacterDef> = {
  // 2026-12-07 bosses (pack art; shown as dialogue portraits)
  boss_grantor: { id: 'boss_grantor', name: 'グラントル', role: 'グリーンランドのボス', portrait: 'assets/v4/bosses/grantor.webp', color: '#3f7a2e' },
  boss_sandrain: { id: 'boss_sandrain', name: 'サンドレイン', role: 'アクアバレーのボス', portrait: 'assets/v4/bosses/sandrain.webp', color: '#b5832e' },
  boss_voltreis: { id: 'boss_voltreis', name: 'ボルトレイス', role: 'ボルトマウンテンのボス', portrait: 'assets/v4/bosses/voltreis.webp', color: '#4a4f8f' },
  dr_mira: { id: 'dr_mira', name: 'ミラ博士', role: 'ミラモン研究所の所長', portrait: P('dr_mira'), color: '#2a6fd6' },
  mother: { id: 'mother', name: 'お母さん', role: 'キミの家族', portrait: P('npc_mother'), color: '#c76a3a' },
  clerk: { id: 'clerk', name: '店員のハナ', role: 'ミラマートの店員', portrait: P('npc_clerk'), color: '#d0802a' },
  farmer_town: { id: 'farmer_town', name: '農家のゲンさん', role: 'ミラファームの農家', portrait: P('npc_farmer'), color: '#4f9a3a' },
  courier: { id: 'courier', name: '配送係のソラ', role: '配送センターの担当', portrait: P('npc_courier'), color: '#2f6fc0' },
  assistant: { id: 'assistant', name: '助手のカイ', role: '研究所の助手', portrait: P('npc_assistant'), color: '#3a64b8' },
  // Stage 01 — Greenland
  farmer: { id: 'farmer', name: '農家のミドリさん', role: 'グリーンランドの農家', portrait: P('npc_farmerw'), color: '#4f9a3a' },
  farm_manager: { id: 'farm_manager', name: '農業会社のタケダさん', role: '農業会社の研究施設', portrait: P('npc_manager'), color: '#2e8b57' },
  driver: { id: 'driver', name: '配送担当のアカネさん', role: '倉庫・配送拠点', portrait: P('npc_driver'), color: '#e0733a' },
  shop: { id: 'shop', name: '市場のマルさん', role: '市場の店員', portrait: P('npc_seller'), color: '#3a8a5a' },
  resident: { id: 'resident', name: 'ウメおばあちゃん', role: '広場の住民', portrait: P('npc_grandma'), color: '#8a5ab8' },
  researcher: { id: 'researcher', name: '環境研究者のシズク', role: '森の研究者', portrait: P('npc_researcher'), color: '#2a9a9a' },
};

export function character(id: string): CharacterDef | undefined {
  return CHARACTERS[id];
}
