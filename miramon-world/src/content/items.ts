// Items, shop catalogue and lab decorations. Prices are in ミラ (in-game only, never real money).
export type ItemCategory = 'tool' | 'material' | 'decor' | 'key' | 'food' | 'equip';

export interface ItemDef {
  id: string;
  name: string;
  category: ItemCategory;
  desc: string;
  price?: number; // shop price; undefined = not sold
  icon: string; // icon key (UI svg)
  color: string;
  /** what buying it actually changes in the game (shown in the shop) */
  effect?: string;
}

export const ITEMS: ItemDef[] = [
  { id: 'notebook', name: '冒険ノート', category: 'key', desc: '聞いた話や手がかりを記録するノート。', icon: 'book', color: '#2f7fe0' },
  { id: 'ration', name: 'おにぎり', category: 'food', desc: 'ミラモンにあげると経験値+15。', price: 20, effect: 'ミラモンの経験値+15。レベルが上がると、作戦ボードでの力（水・生産・保存・配送）が少し上がる。', icon: 'riceball', color: '#f4f4f4' },
  { id: 'snack', name: 'ミラのおやつ', category: 'food', desc: 'ミラモンにあげると経験値+30。', price: 40, effect: 'ミラモンの経験値+30。レベルが上がると、作戦ボードでの力が少し上がる。', icon: 'cookie', color: '#e0a052' },
  { id: 'berry', name: 'ミラベリー', category: 'food', desc: '森でとれる木の実。経験値+10。', icon: 'berry', color: '#c23b6a' },
  { id: 'herb', name: '薬草', category: 'material', desc: 'いいにおいの薬草。キュアモンが好き。', icon: 'leaf', color: '#3fa34d' },
  { id: 'pebble', name: 'きらきら小石', category: 'material', desc: '池で見つけた小石。研究所に飾れる。', icon: 'gem', color: '#8fd0ff' },
  { id: 'spark_shard', name: 'エネルギーのかけら', category: 'material', desc: '光る石。技術開発の材料になる。', price: 60, effect: 'ミラリンクの材料。新しい技術カードを作るときに使う。', icon: 'bolt', color: '#ffcf33' },
  { id: 'mira_crystal', name: 'ミラクリスタル', category: 'material', desc: '第3形態への進化に必要なふしぎな結晶。冒険で手に入る。', icon: 'crystal', color: '#7fe3ff' },
  { id: 'scope', name: 'ミラスコープ', category: 'tool', desc: 'まだ見つけていない手がかりの、調べる場所を教えてくれる道具。', price: 80, effect: '冒険ノートの「まだ見つけていない手がかり」に、どこを調べればよいかのヒントが出る。', icon: 'scope', color: '#2f7fe0' },
  { id: 'map_pin', name: 'ナビピン', category: 'tool', desc: 'クエストの「次にやること」を目立たせてくれるピン。', price: 50, effect: '画面右上のクエストで、次にやることが「次はここ！」と目立つ。', icon: 'pin', color: '#e94b3c' },
  { id: 'work_gloves', name: '作業グローブ', category: 'equip', desc: 'ミラモン1体に装備する、仕事用のグローブ。', price: 120, effect: '装備したミラモンは、作戦ボードでの力が Lv+2 ぶん上がる（Lv10まで）。1体に1つ。', icon: 'wrench', color: '#e0733a' },
  { id: 'decor_plant', name: '観葉植物', category: 'decor', desc: '研究所に置くと緑いっぱい。', price: 60, effect: '研究所に飾れる（見た目だけ。冒険の有利・不利はない）。', icon: 'plant', color: '#3fa34d' },
  { id: 'decor_poster', name: '世界地図ポスター', category: 'decor', desc: '研究所のかべに飾れる大きな地図。', price: 80, effect: '研究所に飾れる（見た目だけ）。', icon: 'poster', color: '#2f7fe0' },
  { id: 'decor_rug', name: 'ミラリンクじゅうたん', category: 'decor', desc: '研究所の床をおしゃれに。', price: 100, effect: '研究所に飾れる（見た目だけ）。', icon: 'rug', color: '#8a6fc9' },
  { id: 'decor_cushion', name: 'ふかふかクッション', category: 'decor', desc: 'ミラモンたちのお昼寝スポット。', icon: 'cushion', color: '#ff8fb1' },
];

export const ITEM_MAP: Record<string, ItemDef> = Object.fromEntries(ITEMS.map((i) => [i.id, i]));

/** Equipment: extra levels on the project boards (capped by each rule's max level). */
export const GEAR_LEVELS: Record<string, number> = { work_gloves: 2 };

export const FOOD_EXP: Record<string, number> = { ration: 15, snack: 30, berry: 10 };

export const SHOP_STOCK = ITEMS.filter((i) => i.price !== undefined);
