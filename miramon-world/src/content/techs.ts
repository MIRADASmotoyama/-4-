// Technologies discovered via ミラリンク (data/links.json) + real-world companies.
// Companies are introduced to learn about business & technology — not advertising or investment advice.
import linksJson from '../data/links.json';
import type { MonsterId } from '../core/types';

export interface TechDef {
  id: string;
  monsters: [MonsterId, MonsterId];
  name: string;
  description: string;
  detail: string;
  usedIn: string[]; // stage ids where the tech card is useful
  hint: string;
}

const DETAIL: Record<string, { detail: string; usedIn: string[]; hint: string }> = {
  'agri-aqua': { detail: '川や水源から水路やパイプで畑に水を送るしくみ。雨が少ない地域でも作物を育てやすくなる。', usedIn: ['stage01', 'stage02'], hint: '「育てる力」と「水の力」を合わせると……？' },
  'agri-tech': { detail: 'センサーで土や作物のようすを測り、データをもとに水やりや肥料を自動で調整する農業。少ない人数でも広い畑を管理できる。', usedIn: ['stage01'], hint: '「育てる力」と「データの力」を合わせると……？' },
  'aqua-ener': { detail: '水が高いところから低いところへ流れる力で発電機を回し、電気をつくる。天気に左右されにくい。', usedIn: ['stage03'], hint: '「流れる水」と「電気の力」を合わせると……？' },
  'ener-tech': { detail: '電気を使う量とつくる量をデータで見て、ちょうどよく配る電力網。ムダな発電を減らせる。', usedIn: ['stage03'], hint: '「電気の力」と「データの力」を合わせると……？' },
  'ener-friz': { detail: '電気で冷たい空気をつくり、食品を低い温度で保つ。傷みにくくなり、捨てる量を減らせる。', usedIn: ['stage01'], hint: '「電気の力」と「冷やす力」を合わせると……？' },
  'friz-logi': { detail: '生産地から店まで、ずっと適切な温度のまま保管・輸送するしくみ。とれたての品質を保ったまま遠くへ届けられる。', usedIn: ['stage01'], hint: '「冷やす力」と「運ぶ力」を合わせると……？' },
  'cure-link': { detail: '離れた地域でも、ビデオ通話やデータ通信で医師の診察やアドバイスを受けられるしくみ。', usedIn: ['stage06'], hint: '「いやす力」と「つなぐ力」を合わせると……？' },
  'cure-logi': { detail: '薬やワクチンなどの医療物資を、必要な場所へすばやく安全に届ける。温度管理が必要なものも多い。', usedIn: ['stage06'], hint: '「いやす力」と「運ぶ力」を合わせると……？' },
  'link-tech': { detail: 'いろいろな機械をインターネットでつなぎ、離れた場所から状態を見たり動かしたりする技術。', usedIn: ['stage02', 'stage03'], hint: '「つなぐ力」と「データの力」を合わせると……？' },
  'agri-seed': { detail: '土地の気候や水の量に合う品種を選んで育てる農業。少ない水でも育ちやすい品種などを活かせる。', usedIn: ['stage01'], hint: '「育てる力」と「種の研究」を合わせると……？' },
  'dro-gear': { detail: 'ドローンなどで高い所や遠い所の設備を見回り、こわれる前に見つけて直す。水道管や発電設備の点検に使われる。', usedIn: ['stage02'], hint: '「空から見る力」と「機械の力」を合わせると……？' },
  'coin-tech': { detail: 'スマートフォンなどのデジタル技術で、お金の支払い・管理・計画を便利にするしくみ。', usedIn: ['future'], hint: '「お金の力」と「データの力」を合わせると……？' },
  'gear-tech': { detail: 'ロボットや制御装置で工場の作業を自動化し、安全で正確に、効率よくものをつくる。', usedIn: ['stage05'], hint: '「ものづくりの力」と「データの力」を合わせると……？' },
};

export const TECHS: TechDef[] = linksJson.recipes.map((r) => ({
  id: r.id,
  monsters: r.monsters as [MonsterId, MonsterId],
  name: r.name,
  description: r.description,
  ...DETAIL[r.id],
}));

export const TECH_MAP: Record<string, TechDef> = Object.fromEntries(TECHS.map((t) => [t.id, t]));

export function findRecipe(a: MonsterId, b: MonsterId): TechDef | undefined {
  return TECHS.find((t) => (t.monsters[0] === a && t.monsters[1] === b) || (t.monsters[0] === b && t.monsters[1] === a));
}

export interface CompanyDef {
  id: string;
  name: string;
  field: string;
  summary: string;
  techIds: string[];
  url: string;
  checkedAt: string; // date official page was checked
  verified: boolean;
  unlock: { stage: string };
}

/** Official pages were fetched on 2026-11-29 (titles/descriptions confirmed). Not a partnership or investment advice. */
export const COMPANIES: CompanyDef[] = [
  {
    id: 'kubota', name: '株式会社クボタ', field: 'スマート農業・農業機械',
    summary: '農業機械などをつくる会社。データや自動化の技術を組み合わせた「スマート農業」で、農業の課題解決と持続可能な食料生産をめざしている（公式サイトより）。',
    techIds: ['agri-tech', 'agri-aqua'], url: 'https://www.kubota.co.jp/innovation/smartagri/', checkedAt: '2026-11-29', verified: true, unlock: { stage: 'stage01' },
  },
  {
    id: 'sakata', name: 'サカタのタネ', field: '種苗（タネ・苗）・品種改良',
    summary: '花や野菜のタネ・苗をつくる種苗メーカー。オリジナル品種の開発（品種改良）を行っている（公式サイトより）。',
    techIds: [], url: 'https://www.sakataseed.co.jp/', checkedAt: '2026-11-29', verified: true, unlock: { stage: 'stage01' },
  },
  {
    id: 'nichirei_logi', name: 'ニチレイロジグループ', field: '低温物流・コールドチェーン',
    summary: '冷蔵・冷凍が必要な食品を、生産者から消費者まで適切な温度で保管・輸送する「低温物流」を行う企業グループ（公式サイトより）。',
    techIds: ['friz-logi', 'ener-friz'], url: 'https://www.nichirei-logi.co.jp/business/', checkedAt: '2026-11-29', verified: true, unlock: { stage: 'stage01' },
  },
];

/** Companies that exist only in the game world (clearly labelled 架空 in the zukan; never mixed with real companies). */
export interface GameCompanyDef { id: string; name: string; field: string; summary: string; techIds: string[]; unlock: { stage: string } }
export const GAME_COMPANIES: GameCompanyDef[] = [
  { id: 'mira_logitech', name: 'ミラロジテック（架空）', field: '物流・ロボット', summary: 'ミラモンとロボットの力で、ものを運ぶ・届けるしくみを開発するゲームの中の会社。ミラタウンの配送センターを手伝っている。', techIds: ['friz-logi', 'gear-tech'], unlock: { stage: 'prologue' } },
  { id: 'mira_energy', name: 'ミラエナジー（架空）', field: 'クリーンエネルギー', summary: '自然の力で電気をつくり、ためて、上手に使うしくみを研究するゲームの中の会社。ボルトマウンテンの発電所を見守っている。', techIds: ['aqua-ener', 'ener-tech'], unlock: { stage: 'stage03' } },
];

/** World problems (図鑑「世界の課題」) */
export interface IssueDef { id: string; stage: string; title: string; summary: string; learn: string }
export const ISSUES: IssueDef[] = [
  { id: 'food', stage: 'stage01', title: '食料不足', summary: '水・生産・保存・輸送のどこか1つが弱いだけで、作っても届く量は減ってしまう。', learn: '原因は1つとはかぎらない。いちばん弱い工程（ボトルネック）を見つけることが大切。' },
  { id: 'water', stage: 'stage02', title: '水不足・水質汚染', summary: '水があっても、きれいでなければ使えない。水源・浄化・水路をセットで考える。', learn: '安全な水を届けるには、量と質の両方が必要。' },
  { id: 'energy', stage: 'stage03', title: 'エネルギー不足', summary: '電気は「つくる量」と「使う量」が時間ごとに変わる。ためる・節約するも大事。', learn: '発電・蓄電・省エネを組み合わせると、少ない発電でも足りるようになる。' },
];
