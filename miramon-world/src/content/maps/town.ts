import type { MapDef } from './types';
import { recruitNeed, TOWN_RETURN } from '../../core/rules/recruit';
import { forest, row, scatter } from './helpers';

const P = { x: 1200, y: 920 }; // plaza center

export const TOWN: MapDef = {
  id: 'town',
  name: 'ミラタウン',
  area: '人とミラモンがいっしょにくらす、はじまりの街',
  width: 2400,
  height: 1800,
  seed: 11,
  bgm: 'town',
  ground: [
    { type: 'grass' },
    // farm fields (south-west)
    { type: 'rect', kind: 'field', x: 180, y: 1470, w: 300, h: 190 },
    { type: 'rect', kind: 'field', x: 520, y: 1500, w: 260, h: 170 },
    // pond (north-west)
    { type: 'rect', kind: 'water', x: 300, y: 250, w: 330, h: 170 },
    // paths
    { type: 'path', pts: [[P.x, P.y], [P.x, 600]], w: 92 },
    { type: 'path', pts: [[P.x, P.y], [900, 900], [560, 800], [330, 640], [40, 600]], w: 84 },
    { type: 'path', pts: [[P.x, P.y], [1520, 900], [1900, 820]], w: 84 },
    { type: 'path', pts: [[1900, 820], [1900, 420]], w: 70 },
    { type: 'path', pts: [[P.x, P.y], [1480, 1150], [1840, 1430]], w: 84 },
    { type: 'path', pts: [[P.x, P.y], [940, 1150], [640, 1400]], w: 80, kind: 'dirt' },
    { type: 'path', pts: [[P.x, P.y], [P.x, 1680]], w: 92 },
    { type: 'plaza', x: P.x, y: P.y, r: 250 },
    { type: 'plaza', x: P.x, y: 1640, r: 120 },
  ],
  objects: [
    { img: 'bld_lab', x: 1200, y: 610, scale: 0.56, collider: { w: 300, h: 120, oy: -50 }, label: 'ミラモン研究所' },
    { img: 'bld_house', x: 560, y: 790, scale: 0.42, collider: { w: 300, h: 110, oy: -45 }, label: 'キミの家' },
    { img: 'bld_shop', x: 1920, y: 810, scale: 0.44, collider: { w: 330, h: 120, oy: -50 }, label: 'ミラマート' },
    { img: 'bld_delivery', x: 1900, y: 1430, scale: 0.5, collider: { w: 420, h: 150, oy: -60 }, label: '配送センター' },
    { img: 'bld_farm', x: 560, y: 1390, scale: 0.5, collider: { w: 380, h: 140, oy: -55 }, label: 'ミラファーム' },
    { img: 'bld_gate', x: 1200, y: 1660, scale: 0.46, collider: { w: 300, h: 90, oy: -30 }, label: 'ワールドゲート' },
    { prop: 'construction', x: 1900, y: 400, collider: { w: 280, h: 70, oy: -20 }, label: 'トレーニングセンター（準備中）' },
    { prop: 'sign', x: 1985, y: 500, label: '住民の依頼' },
    { prop: 'fountain', x: P.x, y: P.y + 70, collider: { w: 220, h: 70, oy: -30 } },
    // plaza dressing
    ...row('lamp', 980, 760, 980, 1090, 2, { w: 16, h: 12 }),
    ...row('lamp', 1420, 760, 1420, 1090, 2, { w: 16, h: 12 }),
    { prop: 'bench', x: 1010, y: 980, collider: { w: 90, h: 20 } },
    { prop: 'bench', x: 1390, y: 980, collider: { w: 90, h: 20 } },
    { prop: 'sign', x: 1060, y: 760, collider: { w: 30, h: 14 } },
    ...scatter(3, 'flowers', 960, 690, 480, 40, 6),
    ...scatter(4, 'flowers', 960, 1120, 480, 40, 6),
    { prop: 'bush', x: 900, y: 700, collider: { w: 70, h: 20 } },
    { prop: 'bush', x: 1500, y: 700, collider: { w: 70, h: 20 } },
    // farm fences + crates
    ...row('fence', 250, 1450, 730, 1450, 4, false, 1),
    { prop: 'vegCabbage', x: 820, y: 1420, collider: { w: 60, h: 20 } },
    { prop: 'vegTomato', x: 870, y: 1440, collider: { w: 60, h: 20 } },
    { prop: 'vegCarrot', x: 810, y: 1470, collider: { w: 60, h: 20 } },
    // delivery crates
    ...row('crate', 1640, 1470, 1700, 1500, 3, { w: 46, h: 18 }),
    // shop shelves: empty until the delivery is fixed, then full; truck drives after recovery
    { prop: 'vegEmpty', x: 1760, y: 880, collider: { w: 60, h: 20 }, when: { flag: 'p.cleared', not: true } },
    { prop: 'vegEmpty', x: 2080, y: 880, collider: { w: 60, h: 20 }, when: { flag: 'p.cleared', not: true } },
    { prop: 'vegTomato', x: 1760, y: 880, collider: { w: 60, h: 20 }, when: { flag: 'p.cleared' } },
    { prop: 'vegCabbage', x: 2080, y: 880, collider: { w: 60, h: 20 }, when: { flag: 'p.cleared' } },
    { prop: 'vegCarrot', x: 2130, y: 905, collider: { w: 60, h: 20 }, when: { flag: 'p.cleared' } },
    { prop: 'truck', x: 1560, y: 1180, anim: 'drive', collider: false, when: { flag: 'p.cleared' } },
    // shop dressing
    { prop: 'bush', x: 1700, y: 830, collider: { w: 70, h: 20 } },
    { prop: 'bush', x: 2140, y: 830, collider: { w: 70, h: 20 } },
    // pond dressing
    { prop: 'rock', x: 300, y: 430, collider: { w: 50, h: 18 } },
    { prop: 'rock', x: 640, y: 300, collider: { w: 50, h: 18 } },
    ...scatter(9, 'flowers', 300, 440, 330, 40, 5),
    // gate crystals
    { prop: 'crystal', x: 1020, y: 1680, collider: { w: 60, h: 20 }, scale: 0.8 },
    { prop: 'crystal', x: 1380, y: 1680, collider: { w: 60, h: 20 }, scale: 0.8 },
    // borders
    ...forest(21, 0, 0, 2400, 170, 1.2),
    ...forest(22, 0, 1760, 2400, 60, 1.0),
    ...forest(23, 2280, 150, 140, 1600, 1.1),
    ...forest(24, 0, 150, 120, 1600, 1.1, [[0, 480, 160, 220]]),
    ...forest(25, 700, 170, 360, 300, 0.7, [[880, 300, 200, 200]], ['tree', 'blossom', 'fruitTree']),
    ...forest(26, 1360, 170, 380, 260, 0.6, [], ['tree', 'blossom']),
    ...forest(27, 2120, 1000, 160, 200, 0.5),
    ...forest(28, 140, 900, 260, 240, 0.5),
    ...forest(29, 1560, 1740, 520, 50, 0.5),
    ...forest(30, 760, 1740, 260, 50, 0.5),
  ],
  interact: [
    // doors
    { id: 'door_lab', kind: 'door', x: 1200, y: 628, r: 70, label: '研究所に入る', talk: [
      { when: { flag: 'p.starter', not: true }, actions: [{ type: 'open', screen: 'story', params: { kind: 'lab' } }, { type: 'dialogue', id: 'lab_intro' }] },
      { actions: [{ type: 'open', screen: 'lab' }] },
    ] },
    { id: 'door_house', kind: 'door', x: 560, y: 806, r: 60, label: '家に入る', talk: [{ when: { flag: 'p.starter' }, actions: [{ type: 'open', screen: 'room' }] }, { dialogue: 'house_door' }] },
    { id: 'door_shop', kind: 'door', x: 1920, y: 828, r: 70, label: 'ミラマートに入る', talk: [
      { when: { flag: 'p.cleared', not: true }, dialogue: 'shop_door_prologue' },
      { actions: [{ type: 'open', screen: 'shop' }] },
    ] },
    { id: 'door_delivery', kind: 'door', x: 1860, y: 1448, r: 80, label: '配送センターを調べる', talk: [
      { when: { flag: 'p.cleared' }, dialogue: 'delivery_after' },
      { when: { flag: 'p.starter', not: true }, dialogue: 'delivery_before_starter' },
      { when: { all: [{ clue: 'p_shelf' }, { clue: 'p_boxes' }, { clue: 'p_lamp' }] }, actions: [{ type: 'dialogue', id: 'delivery_start' }] },
      { dialogue: 'delivery_locked' },
    ] },
    { id: 'door_gate', kind: 'door', x: 1200, y: 1600, r: 90, label: 'ワールドゲート', talk: [
      { when: { flag: 'p.cleared' }, actions: [{ type: 'open', screen: 'worldmap' }] },
      { dialogue: 'gate_locked' },
    ] },
    { id: 'sign_training', kind: 'spot', x: 1900, y: 440, r: 90, label: '町の掲示板を見る', talk: [{ when: { flag: 'p.cleared' }, actions: [{ type: 'open', screen: 'learning', params: { tab: 'challenge' } }] }, { dialogue: 'requests_wip' }] },
    { id: 'sign_town', kind: 'spot', x: 1060, y: 770, r: 50, label: '案内板を読む', talk: [{ dialogue: 'town_sign' }] },
    { id: 'exit_forest', kind: 'exit', x: 60, y: 590, r: 70, label: 'ミラの森へ', talk: [
      { when: { flag: 'p.starter', not: true }, dialogue: 'forest_need_partner' },
      { actions: [{ type: 'goto', map: 'forest', x: 1880, y: 760 }] },
    ] },
    // people
    { id: 'assistant', kind: 'npc', char: 'assistant', x: 1330, y: 660, label: '話す', alertWhen: { flag: 'p.starter', not: true }, talk: [
      { when: { flag: 'p.starter', not: true }, dialogue: 'assistant_before' },
      { when: { flag: 'p.cleared', not: true }, dialogue: 'assistant_mid' },
      { dialogue: 'assistant_after' },
    ] },
    { id: 'clerk', kind: 'npc', char: 'clerk', x: 1800, y: 860, label: '話す', alertWhen: { all: [{ flag: 'p.starter' }, { clue: 'p_shelf', not: true }] }, talk: [
      { when: { flag: 'p.cleared' }, dialogue: 'clerk_after' },
      { when: { flag: 'p.starter', not: true }, dialogue: 'clerk_early' },
      { dialogue: 'clerk_problem' },
    ] },
    { id: 'farmer_town', kind: 'npc', char: 'farmer_town', x: 720, y: 1500, label: '話す', alertWhen: { all: [{ flag: 'p.starter' }, { clue: 'p_boxes', not: true }] }, talk: [
      { when: { flag: 'p.cleared' }, dialogue: 'farmer_town_after' },
      { when: { flag: 'p.starter', not: true }, dialogue: 'farmer_town_early' },
      { dialogue: 'farmer_town_problem' },
    ] },
    { id: 'courier', kind: 'npc', char: 'courier', x: 1640, y: 1500, label: '話す', alertWhen: { all: [{ flag: 'p.starter' }, { clue: 'p_lamp', not: true }] }, talk: [
      { when: { flag: 'p.cleared' }, dialogue: 'courier_after' },
      { when: { flag: 'p.starter', not: true }, dialogue: 'courier_early' },
      { dialogue: 'courier_problem' },
    ] },
    { id: 'dr_gate', kind: 'npc', char: 'dr_mira', x: 1330, y: 1600, label: '話す', when: { flag: 'p.cleared' }, talk: [{ dialogue: 'dr_gate' }] },
    // recruitable starters (the ones not chosen)
    { id: 'wild_tech', kind: 'monster', monster: 'tech', x: 1040, y: 660, label: 'テックモンを見る', when: { all: [TOWN_RETURN, { has: 'tech', not: true }] }, alertWhen: { has: 'tech', not: true }, talk: [{ actions: [{ type: 'open', screen: 'encounter', params: { monster: 'tech', game: 'repair' } }] }] },
    { id: 'wild_agri', kind: 'monster', monster: 'agri', x: 400, y: 1560, label: 'アグリモンを見る', when: { all: [TOWN_RETURN, { has: 'agri', not: true }] }, alertWhen: { has: 'agri', not: true }, talk: [{ actions: [{ type: 'open', screen: 'encounter', params: { monster: 'agri', game: 'grow' } }] }] },
    { id: 'wild_logi', kind: 'monster', monster: 'logi', x: 1560, y: 1250, label: 'ロジモンを見る', when: { all: [TOWN_RETURN, { has: 'logi', not: true }] }, alertWhen: { has: 'logi', not: true }, talk: [{ actions: [{ type: 'open', screen: 'encounter', params: { monster: 'logi', game: 'carry' } }] }] },
    { id: 'wild_coin', kind: 'monster', monster: 'coin', x: 2080, y: 900, label: 'コインモンを見る', when: { all: [recruitNeed('coin'), { has: 'coin', not: true }] }, alertWhen: { has: 'coin', not: true }, talk: [{ actions: [{ type: 'open', screen: 'encounter', params: { monster: 'coin', game: 'budget' } }] }] },
    // gather spots
    { id: 'gather_pond', kind: 'spot', x: 470, y: 470, r: 50, label: 'しらべる', marker: 'sparkle', talk: [{ actions: [{ type: 'dialogue', id: 'gather_pond' }] }] },
  ],
  spawns: {
    home: { x: 560, y: 860 },
    lab: { x: 1200, y: 700 },
    forest: { x: 130, y: 600 },
    gate: { x: 1200, y: 1540 },
    shop: { x: 1920, y: 890 },
    delivery: { x: 1760, y: 1540 },
  },
};
