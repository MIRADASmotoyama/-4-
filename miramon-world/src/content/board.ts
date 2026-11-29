// Stage 01 problem board: cause → effect graph. Cards unlock from gathered clues.
export interface BoardNode {
  id: string;
  title: string;
  text: string;
  col: 0 | 1 | 2 | 3;
  row: number;
  tag: 'fact' | 'guess' | 'constraint' | 'effect';
  requires: string[]; // any of these clue ids unlock it ([] = always)
}

export const S1_NODES: BoardNode[] = [
  { id: 'water', title: '水不足', text: '雨が少なく、水源の能力が60しかない', col: 0, row: 0, tag: 'fact', requires: ['k_water', 'e_water60', 'e_channel'] },
  { id: 'labor', title: '作業能力不足', text: '人手が足りず、生産設備も60人分まで', col: 0, row: 1, tag: 'fact', requires: ['k_labor', 'e_farm60'] },
  { id: 'loss', title: '廃棄・輸送制約', text: '保存率80%・配送能力70', col: 0, row: 2, tag: 'fact', requires: ['k_loss', 'e_retention', 'e_delivery70'] },
  { id: 'prod', title: '生産が減る', text: 'つくれる食料の量が少ない', col: 1, row: 0.5, tag: 'effect', requires: [] },
  { id: 'reach', title: '届く量が減る', text: 'つくった食料が店まで届かない', col: 1, row: 2, tag: 'effect', requires: [] },
  { id: 'shortage', title: '食料不足', text: '100人に48人分しか届かない', col: 2, row: 1.2, tag: 'fact', requires: [] },
  { id: 'price', title: '価格上昇の可能性', text: '仕入れが減ると値段が上がるかも', col: 3, row: 0.6, tag: 'guess', requires: ['k_price', 'e_pricelog'] },
  { id: 'household', title: '家計への影響', text: '買える量が減って生活が苦しい', col: 3, row: 1.8, tag: 'fact', requires: ['k_household'] },
];

export const S1_ENV = { id: 'env', title: '環境を守る', text: '森を全部畑にすると生き物のすみかが減る', requires: ['k_env'] };

export const S1_REQUIRED_LINKS: [string, string][] = [
  ['water', 'prod'],
  ['labor', 'prod'],
  ['loss', 'reach'],
  ['prod', 'shortage'],
  ['reach', 'shortage'],
  ['shortage', 'price'],
];
export const S1_OPTIONAL_LINKS: [string, string][] = [['price', 'household'], ['shortage', 'household']];

export function linkKey(a: string, b: string) {
  return `${a}>${b}`;
}

export function validateLink(a: string, b: string): { ok: boolean; hint: string } {
  const all = [...S1_REQUIRED_LINKS, ...S1_OPTIONAL_LINKS];
  if (all.some(([x, y]) => x === a && y === b)) return { ok: true, hint: '' };
  if (all.some(([x, y]) => x === b && y === a)) return { ok: false, hint: '矢印の向きが逆かも。「原因 → 結果」の順につなごう。' };
  if (a === 'water' || a === 'labor') return { ok: false, hint: 'それは「つくる量」に関係するカードだよ。畑でつくれる量はどうなる？' };
  if (a === 'loss') return { ok: false, hint: '傷んだり運べなかったりすると、何が減るかな？' };
  if (a === 'prod' || a === 'reach') return { ok: false, hint: 'つくる量や届く量が減ると、地域全体ではどうなる？' };
  if (b === 'water' || b === 'labor' || b === 'loss') return { ok: false, hint: '左の列は「原因」。原因から右へ向かってつなごう。' };
  return { ok: false, hint: 'うーん、そのつながりはなさそう。カードの説明をもう一度読んでみよう。' };
}
