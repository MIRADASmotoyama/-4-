import type { Condition } from '../../core/types';
import type { MapDef } from './types';
import { recruitNeed, negate } from '../../core/rules/recruit';
import { forest, row, scatter } from './helpers';

const CLEARED: Condition = { flag: 'stage01.cleared' };
const NOT_CLEARED: Condition = { flag: 'stage01.cleared', not: true };

export const GREENLAND: MapDef = {
  id: 'greenland',
  name: 'グリーンランド',
  area: '第1ステージ：食料危機に立ち向かえ',
  width: 2800,
  height: 2000,
  seed: 77,
  grass: '#8fcf5c',
  bgm: 'field',
  ground: [
    { type: 'grass', color: '#8fcf5c' },
    // spring / reservoir
    { type: 'rect', kind: 'drywater', x: 1180, y: 300, w: 420, h: 220, when: NOT_CLEARED },
    { type: 'rect', kind: 'water', x: 1180, y: 300, w: 420, h: 220, when: CLEARED },
    // farm fields
    { type: 'rect', kind: 'dryfield', x: 260, y: 1080, w: 420, h: 260, when: NOT_CLEARED },
    { type: 'rect', kind: 'dryfield', x: 720, y: 1120, w: 480, h: 240, when: NOT_CLEARED },
    { type: 'rect', kind: 'field', x: 260, y: 1080, w: 420, h: 260, when: CLEARED },
    { type: 'rect', kind: 'field', x: 720, y: 1120, w: 480, h: 240, when: CLEARED },
    // channel from spring to the fields
    { type: 'channel', pts: [[1390, 520], [1390, 700], [1100, 860], [900, 1000], [700, 1080]], w: 26, flowingWhen: CLEARED },
    // roads
    { type: 'path', pts: [[1400, 1990], [1400, 1450]], w: 96 },
    { type: 'path', pts: [[1400, 1450], [1900, 1520], [2300, 1260]], w: 86 },
    { type: 'path', pts: [[1400, 1450], [1000, 1420], [720, 1400]], w: 80, kind: 'dirt' },
    { type: 'path', pts: [[1400, 1450], [1400, 980], [1420, 560]], w: 76, kind: 'dirt' },
    { type: 'path', pts: [[1400, 980], [800, 820], [520, 760]], w: 70, kind: 'dirt' },
    { type: 'path', pts: [[1400, 980], [1900, 900], [2080, 900]], w: 70, kind: 'dirt' },
    { type: 'path', pts: [[1000, 820], [760, 460]], w: 60, kind: 'dirt' },
    { type: 'path', pts: [[2080, 900], [2460, 560]], w: 60, kind: 'dirt' },
    { type: 'path', pts: [[1420, 560], [1700, 440]], w: 54, kind: 'dirt' },
    { type: 'plaza', x: 1400, y: 1460, r: 200 },
    { type: 'plaza', x: 1400, y: 1900, r: 110 },
  ],
  objects: [
    { img: 'bld_gate', x: 1400, y: 1960, scale: 0.36, collider: { w: 220, h: 60, oy: -25 }, label: 'ワールドゲート' },
    { img: 'bld_farm', x: 900, y: 1040, scale: 0.5, collider: { w: 380, h: 140, oy: -55 }, label: 'グリーン農場' },
    { img: 'bld_lab', x: 520, y: 760, scale: 0.46, collider: { w: 250, h: 100, oy: -40 }, label: '農業研究施設' },
    { img: 'bld_delivery', x: 2340, y: 1220, scale: 0.5, collider: { w: 420, h: 150, oy: -60 }, label: '倉庫・配送拠点' },
    { img: 'bld_shop', x: 1960, y: 1520, scale: 0.42, collider: { w: 320, h: 110, oy: -45 }, label: 'グリーン市場' },
    { prop: 'tent', x: 1600, y: 1390, collider: { w: 170, h: 50, oy: -20 }, label: 'プロジェクト本部' },
    { prop: 'caveCrystal', x: 760, y: 450, collider: { w: 200, h: 70, oy: -20 }, label: '水晶の洞窟' },
    { prop: 'caveIce', x: 2460, y: 560, collider: { w: 200, h: 70, oy: -20 }, label: '氷の洞窟' },
    { prop: 'sign', x: 1730, y: 470, collider: { w: 30, h: 14 }, label: '秘密の森' },
    { prop: 'hut', x: 1640, y: 560, scale: 0.7, collider: { w: 100, h: 40, oy: -16 }, label: '水源ポンプ' },
    // market stalls: empty before / full after
    { prop: 'vegEmpty', x: 1790, y: 1600, when: NOT_CLEARED, collider: { w: 60, h: 20 } },
    { prop: 'vegEmpty', x: 1860, y: 1630, when: NOT_CLEARED, collider: { w: 60, h: 20 } },
    { prop: 'vegEmpty', x: 2080, y: 1620, when: NOT_CLEARED, collider: { w: 60, h: 20 } },
    { prop: 'vegTomato', x: 1790, y: 1600, when: CLEARED, collider: { w: 60, h: 20 } },
    { prop: 'vegCabbage', x: 1860, y: 1630, when: CLEARED, collider: { w: 60, h: 20 } },
    { prop: 'vegCarrot', x: 2080, y: 1620, when: CLEARED, collider: { w: 60, h: 20 } },
    { prop: 'sign', x: 2120, y: 1560, collider: { w: 30, h: 14 } },
    // trucks: parked before, driving after
    { prop: 'truck', x: 2140, y: 1300, when: NOT_CLEARED, collider: { w: 130, h: 30 } },
    { prop: 'truck', id: 'truck_drive', x: 2000, y: 1420, when: CLEARED, anim: 'drive', collider: false },
    ...row('crate', 2180, 1330, 2280, 1350, 3, { w: 46, h: 18 }),
    // windmills
    { prop: 'windmill', x: 220, y: 980, collider: { w: 30, h: 16 } },
    { prop: 'windmill', x: 1260, y: 1060, collider: { w: 30, h: 16 } },
    ...row('fence', 330, 1060, 650, 1060, 3),
    ...row('fence', 800, 1100, 1120, 1100, 3),
    { prop: 'bench', x: 1250, y: 1530, collider: { w: 90, h: 20 } },
    { prop: 'lamp', x: 1220, y: 1380, collider: { w: 16, h: 12 } },
    { prop: 'lamp', x: 1580, y: 1540, collider: { w: 16, h: 12 } },
    ...scatter(14, 'flowers', 1200, 1580, 400, 60, 6),
    ...scatter(15, 'flowers', 1200, 600, 400, 80, 4),
    { prop: 'crystal', x: 640, y: 480, scale: 0.7, collider: { w: 50, h: 16 } },
    { prop: 'iceCrystal', x: 2580, y: 600, scale: 0.7, collider: { w: 50, h: 16 } },
    { prop: 'rock', x: 1150, y: 540, collider: { w: 50, h: 18 } },
    { prop: 'bigRock', x: 1640, y: 320, collider: { w: 90, h: 26 } },
    // forest (north-east) & borders
    ...forest(81, 1880, 160, 760, 560, 1.1, [[2360, 420, 220, 200]], ['tree', 'pine', 'fruitTree', 'blossom']),
    ...forest(82, 1700, 140, 200, 260, 1.2, [], ['pine', 'tree']),
    ...forest(83, 0, 0, 2800, 170, 1.2),
    ...forest(84, 0, 1880, 1250, 140, 1.1),
    ...forest(85, 1550, 1880, 1250, 140, 1.1),
    ...forest(86, 0, 150, 160, 1750, 1.1),
    ...forest(87, 2680, 150, 140, 1750, 1.1),
    ...forest(88, 200, 160, 360, 380, 0.7, [], ['pine', 'tree']),
    ...forest(89, 2200, 1500, 460, 360, 0.7),
    ...forest(90, 200, 1460, 500, 380, 0.6, [], ['tree', 'fruitTree']),
  ],
  interact: [
    { id: 'gl_exit', kind: 'exit', x: 1400, y: 1910, r: 80, label: 'ワールドゲートにもどる', talk: [{ actions: [{ type: 'open', screen: 'worldmap' }] }] },
    // people
    { id: 'gl_farmer', kind: 'npc', char: 'farmer', x: 1080, y: 1420, label: '話を聞く', alertWhen: { clue: 'k_water', not: true }, talk: [
      { when: CLEARED, dialogue: 's1_farmer_after' },
      { dialogue: 's1_farmer' },
    ] },
    { id: 'gl_manager', kind: 'npc', char: 'farm_manager', x: 640, y: 830, label: '話を聞く', alertWhen: { clue: 'k_labor', not: true }, talk: [
      { when: CLEARED, dialogue: 's1_manager_after' },
      { dialogue: 's1_manager' },
    ] },
    { id: 'gl_driver', kind: 'npc', char: 'driver', x: 2230, y: 1400, label: '話を聞く', alertWhen: { clue: 'k_loss', not: true }, talk: [
      { when: CLEARED, dialogue: 's1_driver_after' },
      { dialogue: 's1_driver' },
    ] },
    { id: 'gl_shop', kind: 'npc', char: 'shop', x: 1840, y: 1680, label: '話を聞く', alertWhen: { clue: 'k_price', not: true }, talk: [
      { when: CLEARED, dialogue: 's1_shop_after' },
      { dialogue: 's1_shop' },
    ] },
    { id: 'gl_resident', kind: 'npc', char: 'resident', x: 1290, y: 1500, label: '話を聞く', alertWhen: { clue: 'k_household', not: true }, talk: [
      { when: CLEARED, dialogue: 's1_resident_after' },
      { dialogue: 's1_resident' },
    ] },
    { id: 'gl_researcher', kind: 'npc', char: 'researcher', x: 2030, y: 900, label: '話を聞く', alertWhen: { clue: 'k_env', not: true }, talk: [
      { when: CLEARED, dialogue: 's1_researcher_after' },
      { dialogue: 's1_researcher' },
    ] },
    // investigation spots (evidence)
    { id: 'ev_spring', kind: 'spot', x: 1390, y: 430, r: 110, label: '水源をしらべる', marker: 'sparkle', when: NOT_CLEARED, talk: [{ dialogue: 'ev_spring' }] },
    { id: 'ev_channel', kind: 'spot', x: 1150, y: 830, r: 70, label: '水路をしらべる', marker: 'sparkle', when: NOT_CLEARED, talk: [{ dialogue: 'ev_channel' }] },
    { id: 'ev_field', kind: 'spot', x: 470, y: 1200, r: 100, label: '畑をしらべる', marker: 'sparkle', when: NOT_CLEARED, talk: [{ dialogue: 'ev_field' }] },
    { id: 'ev_warehouse', kind: 'spot', x: 2230, y: 1330, r: 70, label: '倉庫の箱をしらべる', marker: 'sparkle', when: NOT_CLEARED, talk: [{ dialogue: 'ev_warehouse' }] },
    { id: 'ev_truck', kind: 'spot', x: 2140, y: 1320, r: 80, label: '配送車をしらべる', marker: 'sparkle', when: NOT_CLEARED, talk: [{ dialogue: 'ev_truck' }] },
    { id: 'ev_shelf', kind: 'spot', x: 1860, y: 1620, r: 80, label: '市場の棚をしらべる', marker: 'sparkle', when: NOT_CLEARED, talk: [{ dialogue: 'ev_shelf' }] },
    { id: 'ev_price', kind: 'spot', x: 2120, y: 1570, r: 50, label: '値札の記録を見る', marker: 'sparkle', when: NOT_CLEARED, talk: [{ dialogue: 'ev_price' }] },
    // project HQ
    { id: 'gl_hq', kind: 'spot', x: 1600, y: 1410, r: 100, label: 'プロジェクト本部', marker: 'door', talk: [
      { when: CLEARED, dialogue: 's1_hq_after' },
      { when: { flag: 's1.board', not: true }, actions: [{ type: 'dialogue', id: 's1_hq_board' }] },
      { when: { flag: 'v51.legacy' }, actions: [{ type: 'dialogue', id: 's1_hq_menu_legacy' }] },
      { actions: [{ type: 'dialogue', id: 's1_hq_menu' }] },
    ] },
    // recruit places
    { id: 'cave_crystal', kind: 'door', x: 760, y: 470, r: 90, label: '水晶の洞窟に入る', talk: [
      { when: { has: 'aqua' }, dialogue: 'cave_crystal_done' },
      { when: negate(recruitNeed('aqua')), dialogue: 'cave_crystal_locked' },
      { actions: [{ type: 'dialogue', id: 'cave_crystal' }] },
    ] },
    { id: 'cave_ice', kind: 'door', x: 2460, y: 580, r: 90, label: '氷の洞窟に入る', talk: [
      { when: { has: 'friz' }, dialogue: 'cave_ice_done' },
      { when: negate(recruitNeed('friz')), dialogue: 'cave_ice_locked' },
      { actions: [{ type: 'dialogue', id: 'cave_ice' }] },
    ] },
    { id: 'secret_forest', kind: 'door', x: 1760, y: 440, r: 80, label: '秘密の森へ', marker: 'sparkle', talk: [
      { when: { has: 'seed' }, dialogue: 'secret_forest_done' },
      { when: negate(recruitNeed('seed')), dialogue: 'secret_forest_locked' },
      { actions: [{ type: 'dialogue', id: 'secret_forest' }] },
    ] },
    { id: 'facility', kind: 'door', x: 520, y: 780, r: 70, label: '研究施設に入る', talk: [
      { when: { has: 'dro' }, dialogue: 'facility_done' },
      { when: { clue: 'k_labor', not: true }, dialogue: 'facility_locked' },
      { actions: [{ type: 'dialogue', id: 'facility' }] },
    ] },
    { id: 'gl_pump', kind: 'spot', x: 1640, y: 580, r: 70, label: 'ポンプをしらべる', talk: [{ dialogue: 'gl_pump' }] },
    // fallback recruits so no starter choice blocks progress
    { id: 'gl_wild_agri', kind: 'monster', monster: 'agri', x: 980, y: 1250, label: 'アグリモンを見る', when: { all: [recruitNeed('agri'), { has: 'agri', not: true }] }, alertWhen: { has: 'agri', not: true }, talk: [{ actions: [{ type: 'open', screen: 'encounter', params: { monster: 'agri', game: 'grow' } }] }] },
    { id: 'gl_wild_logi', kind: 'monster', monster: 'logi', x: 2440, y: 1340, label: 'ロジモンを見る', when: { all: [recruitNeed('logi'), { has: 'logi', not: true }] }, alertWhen: { has: 'logi', not: true }, talk: [{ actions: [{ type: 'open', screen: 'encounter', params: { monster: 'logi', game: 'carry' } }] }] },
    { id: 'gl_wild_tech', kind: 'monster', monster: 'tech', x: 400, y: 840, label: 'テックモンを見る', when: { all: [recruitNeed('tech'), { has: 'tech', not: true }] }, alertWhen: { has: 'tech', not: true }, talk: [{ actions: [{ type: 'open', screen: 'encounter', params: { monster: 'tech', game: 'repair' } }] }] },
  ],
  spawns: { gate: { x: 1400, y: 1780 } },
};
