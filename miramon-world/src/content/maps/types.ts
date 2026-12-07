import type { Action, Condition, MonsterId } from '../../core/types';

export type PropKey =
  | 'tree' | 'pine' | 'fruitTree' | 'blossom' | 'bush' | 'flowers' | 'rock' | 'bigRock' | 'fence' | 'lamp'
  | 'sign' | 'crate' | 'vegTomato' | 'vegCabbage' | 'vegCarrot' | 'vegEmpty' | 'chest' | 'chestOpen'
  | 'fountain' | 'tent' | 'truck' | 'hut' | 'construction' | 'bench' | 'windmill' | 'solar'
  | 'crystal' | 'iceCrystal' | 'caveCrystal' | 'caveIce' | 'gather'
  | 'lampOff' | 'lampOn' | 'well' | 'wellFull' | 'batteryHouse' | 'plantStopped' | 'windmillStopped';

export type ImageKey = 'bld_lab' | 'bld_shop' | 'bld_house' | 'bld_delivery' | 'bld_farm' | 'bld_gate';

export type GroundOp =
  | { type: 'grass'; color?: string; biome?: 'meadow' | 'desert' | 'snow'; when?: Condition }
  | { type: 'path'; pts: [number, number][]; w: number; kind?: 'cobble' | 'dirt' }
  | { type: 'plaza'; x: number; y: number; r: number }
  | { type: 'rect'; kind: 'field' | 'dryfield' | 'water' | 'drywater' | 'sand' | 'soil' | 'stone' | 'forest' | 'snow' | 'wood'; x: number; y: number; w: number; h: number; when?: Condition }
  | { type: 'channel'; pts: [number, number][]; w: number; flowingWhen?: Condition };

export interface Collider { w: number; h: number; ox?: number; oy?: number }

export interface MapObject {
  id?: string;
  /** procedural prop or loaded image */
  prop?: PropKey;
  img?: ImageKey;
  x: number;
  y: number; // bottom anchor
  scale?: number;
  flip?: boolean;
  collider?: Collider | false;
  when?: Condition;
  /** label shown above (building names) */
  label?: string;
  /** subtle bob/sway animation */
  anim?: 'sway' | 'bob' | 'spin' | 'drive';
  depthOffset?: number;
}

export interface TalkRule {
  when?: Condition;
  dialogue?: string;
  actions?: Action[];
}

export interface Interactable {
  id: string;
  x: number;
  y: number;
  r?: number;
  label: string;
  /** 'npc' uses character sprite; 'monster' uses monster sprite; 'spot' is invisible/marker */
  kind: 'npc' | 'monster' | 'spot' | 'door' | 'exit';
  char?: string;
  monster?: MonsterId;
  when?: Condition;
  /** show '!' marker when condition matches */
  alertWhen?: Condition;
  talk: TalkRule[];
  scale?: number;
  flip?: boolean;
  marker?: 'sparkle' | 'door' | 'none';
}

export interface MapDef {
  id: string;
  name: string;
  area: string;
  width: number;
  height: number;
  seed: number;
  grass?: string;
  /** soft color over the whole map (e.g. night during a power shortage); drawn under labels */
  tint?: { color: number; alpha: number; when?: Condition };
  ground: GroundOp[];
  objects: MapObject[];
  interact: Interactable[];
  spawns: Record<string, { x: number; y: number }>;
  bgm: 'town' | 'forest' | 'field' | 'cave';
}
