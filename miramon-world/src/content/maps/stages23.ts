import type { Condition } from '../../core/types';
import type { MapDef } from './types';
import { recruitNeed } from '../../core/rules/recruit';
import { forest, row, scatter } from './helpers';

const C2: Condition = { flag: 'stage02.cleared' };
const N2: Condition = { flag: 'stage02.cleared', not: true };
const C3: Condition = { flag: 'stage03.cleared' };
const N3: Condition = { flag: 'stage03.cleared', not: true };

export const AQUAVALLEY: MapDef = {
  id: 'aquavalley',
  name: 'アクアバレー',
  area: '第2ステージ：安全な水を村へ',
  width: 2400,
  height: 1700,
  seed: 202,
  grass: '#e8cf8e',
  bgm: 'field',
  ground: [
    // desert valley: it STAYS a desert after the fix (12/06). What changes is the water system and village life:
    // the river runs clear, channels flow, the reservoir fills, small plots along the channel turn green, the well has water.
    { type: 'grass', color: '#e8cf8e', biome: 'desert' },
    { type: 'rect', kind: 'drywater', x: 180, y: 260, w: 2040, h: 150, when: N2 },
    { type: 'rect', kind: 'water', x: 180, y: 260, w: 2040, h: 150, when: C2 },
    { type: 'rect', kind: 'water', x: 1900, y: 520, w: 260, h: 160 },
    { type: 'channel', pts: [[2030, 680], [2030, 900], [1500, 1000], [1000, 1100], [700, 1180]], w: 24, flowingWhen: C2 },
    { type: 'path', pts: [[1200, 1690], [1200, 1250]], w: 90 },
    { type: 'path', pts: [[1200, 1250], [700, 1200], [420, 1050]], w: 76, kind: 'dirt' },
    { type: 'path', pts: [[1200, 1250], [1700, 1150], [2000, 760]], w: 76, kind: 'dirt' },
    { type: 'path', pts: [[1200, 1250], [1200, 560]], w: 70, kind: 'dirt' },
    { type: 'plaza', x: 1200, y: 1260, r: 190 },
    { type: 'plaza', x: 1200, y: 1600, r: 100 },
    { type: 'rect', kind: 'dryfield', x: 300, y: 1260, w: 360, h: 200 },
    // after: only the part of the field the channel reaches turns green (not the whole valley)
    { type: 'rect', kind: 'field', x: 480, y: 1260, w: 180, h: 200, when: C2 },
    { type: 'rect', kind: 'field', x: 1250, y: 986, w: 160, h: 50, when: C2 },
    { type: 'rect', kind: 'field', x: 860, y: 1120, w: 130, h: 40, when: C2 },
    // reservoir on the channel: dry pit before, full after
    { type: 'rect', kind: 'stone', x: 930, y: 990, w: 200, h: 84 },
    { type: 'rect', kind: 'drywater', x: 942, y: 1000, w: 176, h: 64, when: N2 },
    { type: 'rect', kind: 'water', x: 942, y: 1000, w: 176, h: 64, when: C2 },
    { type: 'rect', kind: 'sand', x: 1000, y: 470, w: 400, h: 110 },
  ],
  objects: [
    { img: 'bld_gate', x: 1200, y: 1660, scale: 0.34, collider: { w: 200, h: 60, oy: -25 }, label: 'ワールドゲート' },
    { img: 'bld_house', x: 520, y: 1060, scale: 0.36, collider: { w: 240, h: 90, oy: -35 }, label: '川ぞいの村' },
    { img: 'bld_house', x: 820, y: 960, scale: 0.32, flip: true, collider: { w: 210, h: 80, oy: -30 } },
    { img: 'bld_lab', x: 1560, y: 1080, scale: 0.4, collider: { w: 220, h: 90, oy: -35 }, label: '浄水研究所' },
    { prop: 'tent', x: 1400, y: 1210, collider: { w: 170, h: 50, oy: -20 }, label: 'プロジェクト本部' },
    { prop: 'hut', x: 2030, y: 520, scale: 0.7, collider: { w: 100, h: 40, oy: -16 }, label: 'わき水' },
    { prop: 'well', x: 760, y: 1140, scale: 0.8, collider: { w: 80, h: 24, oy: -6 }, label: '村の井戸（からっぽ）', when: N2 },
    { prop: 'wellFull', x: 760, y: 1140, scale: 0.8, collider: { w: 80, h: 24, oy: -6 }, label: '村の井戸（きれいな水）', when: C2 },
    { prop: 'sign', x: 1150, y: 990, collider: { w: 30, h: 14 }, label: '貯水池', when: C2 },
    { prop: 'vegCabbage', x: 1440, y: 1040, collider: { w: 40, h: 16 }, when: C2 },
    { prop: 'vegCarrot', x: 560, y: 1480, collider: { w: 40, h: 16 }, when: C2 },
    { prop: 'vegEmpty', x: 400, y: 1480, collider: { w: 40, h: 16 } },
    ...row('rock', 220, 430, 2160, 430, 9, { w: 50, h: 18 }),
    ...scatter(31, 'flowers', 260, 1500, 500, 120, 9),
    { prop: 'blossom', x: 380, y: 1560, collider: { w: 40, h: 20 } },
    { prop: 'sign', x: 520, y: 1520, collider: { w: 30, h: 14 }, label: '花の草原' },
    ...forest(201, 0, 0, 2400, 240, 1.2, [], ['bigRock', 'rock', 'tree', 'bush']),
    ...forest(202, 0, 1620, 1050, 100, 1, [], ['bigRock', 'rock', 'tree', 'bush']),
    ...forest(203, 1350, 1620, 1050, 100, 1, [], ['bigRock', 'rock', 'tree', 'bush']),
    ...forest(204, 0, 420, 160, 1250, 1.1, [], ['bigRock', 'rock', 'tree', 'bush']),
    ...forest(205, 2260, 420, 160, 1250, 1.1, [], ['bigRock', 'rock', 'tree', 'bush']),
    ...forest(206, 1700, 1300, 520, 300, 0.7),
  ],
  interact: [
    { id: 'av_exit', kind: 'exit', x: 1200, y: 1620, r: 80, label: 'ワールドゲートにもどる', talk: [{ actions: [{ type: 'open', screen: 'worldmap' }] }] },
    { id: 'av_chief', kind: 'npc', char: 'mother', x: 640, y: 1130, label: '話を聞く', alertWhen: { clue: 'w_village', not: true }, talk: [{ when: C2, dialogue: 's2_chief_after' }, { dialogue: 's2_chief' }] },
    { id: 'av_doctor', kind: 'npc', char: 'assistant', x: 1480, y: 1140, label: '話を聞く', alertWhen: { clue: 'w_health', not: true }, talk: [{ when: C2, dialogue: 's2_doctor_after' }, { dialogue: 's2_doctor' }] },
    { id: 'av_fisher', kind: 'npc', char: 'farmer_town', x: 900, y: 470, label: '話を聞く', alertWhen: { clue: 'w_river', not: true }, talk: [{ when: C2, dialogue: 's2_fisher_after' }, { dialogue: 's2_fisher' }] },
    { id: 'av_spring', kind: 'spot', x: 2030, y: 560, r: 90, label: 'わき水をしらべる', marker: 'sparkle', when: N2, talk: [{ dialogue: 'ev2_spring' }] },
    { id: 'av_river', kind: 'spot', x: 1200, y: 420, r: 100, label: '川をしらべる', marker: 'sparkle', when: N2, talk: [{ dialogue: 'ev2_river' }] },
    { id: 'av_hq', kind: 'spot', x: 1400, y: 1230, r: 100, label: 'プロジェクト本部', marker: 'door', talk: [
      { when: C2, dialogue: 's2_hq_after' },
      { when: { all: [{ flag: 's2.board' }, { flag: 'v51.legacy' }] }, dialogue: 's2_hq_menu_legacy' },
      { when: { flag: 's2.board' }, dialogue: 's2_hq_menu' },
      { when: { all: [{ clue: 'w_village' }, { clue: 'w_river' }, { clue: 'w_spring' }] }, dialogue: 's2_hq_board' },
      { dialogue: 's2_hq_need' },
    ] },
    { id: 'av_wild_cure', kind: 'monster', monster: 'cure', x: 420, y: 1540, label: 'キュアモンを見る', when: { all: [recruitNeed('cure'), { has: 'cure', not: true }] }, alertWhen: { has: 'cure', not: true }, talk: [{ actions: [{ type: 'open', screen: 'encounter', params: { monster: 'cure', game: 'herbs' } }] }] },
    { id: 'av_wild_aqua', kind: 'monster', monster: 'aqua', x: 2120, y: 700, label: 'アクアモンを見る', when: { has: 'aqua', not: true }, alertWhen: { has: 'aqua', not: true }, talk: [{ actions: [{ type: 'open', screen: 'encounter', params: { monster: 'aqua', game: 'pipes' } }] }] },
  ],
  spawns: { gate: { x: 1200, y: 1500 } },
};

export const VOLTMOUNTAIN: MapDef = {
  id: 'voltmountain',
  name: 'ボルトマウンテン',
  area: '第3ステージ：夜も明かりがつく町へ',
  width: 2400,
  height: 1700,
  seed: 303,
  grass: '#eef5fd',
  bgm: 'field',
  // power shortage: the town looks like a dark evening until stage 3 is cleared
  tint: { color: 0x1d2b53, alpha: 0.3, when: N3 },
  ground: [
    // snowy mountain town
    { type: 'grass', color: '#eef5fd', biome: 'snow' },
    { type: 'rect', kind: 'stone', x: 900, y: 980, w: 600, h: 320 },
    { type: 'rect', kind: 'water', x: 220, y: 300, w: 380, h: 200 },
    { type: 'path', pts: [[1200, 1690], [1200, 1300]], w: 90 },
    { type: 'path', pts: [[1200, 1140], [600, 900], [420, 520]], w: 70, kind: 'dirt' },
    { type: 'path', pts: [[1200, 1140], [1800, 900], [2000, 520]], w: 70, kind: 'dirt' },
    { type: 'path', pts: [[1200, 1000], [1200, 500]], w: 70, kind: 'dirt' },
    { type: 'plaza', x: 1200, y: 1600, r: 100 },
  ],
  objects: [
    { img: 'bld_gate', x: 1200, y: 1660, scale: 0.34, collider: { w: 200, h: 60, oy: -25 }, label: 'ワールドゲート' },
    { img: 'bld_house', x: 1000, y: 1180, scale: 0.32, collider: { w: 210, h: 80, oy: -30 }, label: 'ふもとの町' },
    { img: 'bld_shop', x: 1420, y: 1200, scale: 0.34, collider: { w: 250, h: 90, oy: -35 } },
    { img: 'bld_delivery', x: 1950, y: 560, scale: 0.42, collider: { w: 340, h: 120, oy: -50 }, label: '廃工場' },
    { prop: 'plantStopped', x: 1200, y: 520, collider: { w: 150, h: 60, oy: -20 }, label: '発電所（止まっている）', when: N3 },
    { prop: 'hut', x: 1200, y: 520, collider: { w: 150, h: 60, oy: -20 }, label: '発電所（動いている）', when: C3 },
    { prop: 'batteryHouse', x: 1060, y: 760, scale: 0.8, collider: { w: 110, h: 30, oy: -10 }, label: '蓄電小屋', when: C3 },
    { prop: 'tent', x: 1560, y: 1420, collider: { w: 170, h: 50, oy: -20 }, label: 'プロジェクト本部' },
    { prop: 'construction', x: 620, y: 700, scale: 0.6, collider: { w: 170, h: 40, oy: -10 }, label: '通信塔（調整中）', when: { has: 'link', not: true } },
    // before: windmills stopped, no solar, street lamps dark / after: turning, solar panels, lamps lit
    { prop: 'windmillStopped', x: 1500, y: 700, collider: { w: 30, h: 16 }, when: N3 },
    { prop: 'windmillStopped', x: 1650, y: 760, collider: { w: 30, h: 16 }, when: N3 },
    { prop: 'windmill', x: 1500, y: 700, collider: { w: 30, h: 16 }, when: C3 },
    { prop: 'windmill', x: 1650, y: 760, collider: { w: 30, h: 16 }, when: C3 },
    { prop: 'solar', x: 900, y: 760, collider: { w: 90, h: 20 }, when: C3 },
    { prop: 'solar', x: 800, y: 820, collider: { w: 90, h: 20 }, when: C3 },
    ...row('lampOff', 940, 1320, 1460, 1320, 4, { w: 16, h: 12 }).map((o) => ({ ...o, when: N3 })),
    ...row('lampOn', 940, 1320, 1460, 1320, 4, { w: 16, h: 12 }).map((o) => ({ ...o, when: C3 })),
    { prop: 'lampOff', x: 1200, y: 1080, collider: { w: 16, h: 12 }, when: N3 },
    { prop: 'lampOn', x: 1200, y: 1080, collider: { w: 16, h: 12 }, when: C3 },
    ...forest(301, 0, 0, 2400, 260, 1.2, [], ['pine', 'pine', 'tree']),
    ...forest(302, 0, 1620, 1050, 100, 1, [], ['pine', 'tree']),
    ...forest(303, 1350, 1620, 1050, 100, 1, [], ['pine', 'tree']),
    ...forest(304, 0, 520, 160, 1150, 1.1, [], ['pine']),
    ...forest(305, 2260, 260, 160, 1400, 1.1, [], ['pine']),
    { prop: 'bigRock', x: 700, y: 400, collider: { w: 90, h: 26 } },
    { prop: 'bigRock', x: 1700, y: 380, collider: { w: 90, h: 26 } },
  ],
  interact: [
    { id: 'vm_exit', kind: 'exit', x: 1200, y: 1620, r: 80, label: 'ワールドゲートにもどる', talk: [{ actions: [{ type: 'open', screen: 'worldmap' }] }] },
    { id: 'vm_mayor', kind: 'npc', char: 'clerk', x: 1300, y: 1260, label: '話を聞く', alertWhen: { clue: 'v_night', not: true }, talk: [{ when: C3, dialogue: 's3_mayor_after' }, { dialogue: 's3_mayor' }] },
    { id: 'vm_engineer', kind: 'npc', char: 'farm_manager', x: 1320, y: 580, label: '話を聞く', alertWhen: { clue: 'v_plant', not: true }, talk: [{ when: C3, dialogue: 's3_engineer_after' }, { dialogue: 's3_engineer' }] },
    { id: 'vm_kid', kind: 'npc', char: 'driver', x: 880, y: 1240, label: '話を聞く', alertWhen: { clue: 'v_waste', not: true }, talk: [{ when: C3, dialogue: 's3_kid_after' }, { dialogue: 's3_kid' }] },
    { id: 'vm_hq', kind: 'spot', x: 1560, y: 1440, r: 100, label: 'プロジェクト本部', marker: 'door', talk: [
      { when: C3, dialogue: 's3_hq_after' },
      { when: { all: [{ flag: 's3.board' }, { flag: 'v51.legacy' }] }, dialogue: 's3_hq_menu_legacy' },
      { when: { flag: 's3.board' }, dialogue: 's3_hq_menu' },
      { when: { all: [{ clue: 'v_night' }, { clue: 'v_plant' }, { clue: 'v_waste' }] }, dialogue: 's3_hq_board' },
      { dialogue: 's3_hq_need' },
    ] },
    { id: 'vm_factory', kind: 'door', x: 1950, y: 580, r: 90, label: '廃工場に入る', talk: [
      { when: { has: 'gear' }, dialogue: 'factory_done' },
      { actions: [{ type: 'open', screen: 'encounter', params: { monster: 'gear', game: 'gears' } }] },
    ] },
    { id: 'vm_tower', kind: 'door', x: 620, y: 720, r: 90, label: '通信塔をしらべる', talk: [
      { when: { has: 'link' }, dialogue: 'tower_done' },
      { actions: [{ type: 'open', screen: 'encounter', params: { monster: 'link', game: 'antenna' } }] },
    ] },
    { id: 'vm_wild_ener', kind: 'monster', monster: 'ener', x: 1100, y: 600, label: 'エネルモンを見る', when: { has: 'ener', not: true }, alertWhen: { has: 'ener', not: true }, talk: [{ actions: [{ type: 'open', screen: 'encounter', params: { monster: 'ener', game: 'circuit' } }] }] },
  ],
  spawns: { gate: { x: 1200, y: 1500 } },
};

void N3;
