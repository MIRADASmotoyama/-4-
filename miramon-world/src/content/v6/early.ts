// v6 final (2026-12-12): stages 1–3 on the same 3-column board (事実 → 原因 → 影響) and the same multi-Miramon puzzle as 4–8.
// Fact cards open from the records already found in each region's own investigation (v5.1 field map / water lab / meters),
// so the facts match the official game data of those screens (pack BOARD_CARDS s1–s3 adapted: e.g. the trucks have room
// today, the limit shows only when more food is made). Cause and impact cards are candidates shown from the start.
// The puzzle uses the v6 design model s1–s3 (src/data/v6/stages.json) + helpers; its 「マス」 are a planning scale, the
// region's own game (物流ライン / 水の道 / 1日の電気) then tests the plan in detail.
import type { BoardDef, Node3 } from '../../core/v6/board3';
import type { PuzzleStage } from './types';

export type EarlyId = 'stage01' | 'stage02' | 'stage03';
export const EARLY_IDS: EarlyId[] = ['stage01', 'stage02', 'stage03'];

export interface EarlyStage extends PuzzleStage {
  id: EarlyId;
  /** fact node → records (any of them) that open it; where to look when it is still closed */
  src: Record<string, { ids: string[]; where: string }>;
  /** Dr. Mira: goal → how → what to look at (max 3 bubbles) */
  nav: { board: [string, string, string]; puzzle: [string, string, string] };
}

const n = (stageId: string, id: string, column: Node3['column'], body: string): Node3 => ({ id, stageId, column, body, sourceId: id });

const S1: BoardDef = {
  stageId: 'stage01',
  nodes: [
    n('stage01', 'e1_f_water', 'fact', '畑へ送れる水は、60人分の作物を育てる量まで'),
    n('stage01', 'e1_f_farm', 'fact', '今の人手でつくれるのは 60人分'),
    n('stage01', 'e1_f_cold', 'fact', '冷蔵室に入るのは 30人分。入らない分は常温で傷む'),
    n('stage01', 'e1_f_truck', 'fact', 'トラックが1日に運べるのは 70人分まで（今日は48人分）'),
    n('stage01', 'e1_f_shelf', 'fact', '市場に入ったのは 48人分。形の悪い5人分はすてた'),
    n('stage01', 'e1_f_eat', 'fact', '1人が食べる量は去年と同じ。町には100人'),
    n('stage01', 'e1_c_produce', 'cause', '畑でつくれる量が少ない（水と人手）'),
    n('stage01', 'e1_c_store', 'cause', '冷蔵室が小さく、保存できる量が少ない'),
    n('stage01', 'e1_c_deliver', 'cause', '運べる量に上限がある（つくる量がふえると足りなくなる）'),
    n('stage01', 'e1_c_eatmore', 'cause', 'みんなが前より たくさん食べるようになった（うわさ）'),
    n('stage01', 'e1_i_short', 'impact', '町の100人に、食べものが足りない'),
    n('stage01', 'e1_i_waste', 'impact', '傷んだ食べものが すてられる'),
    n('stage01', 'e1_i_price', 'impact', '野菜の値段が上がる'),
  ],
  truth: [
    { from: 'e1_f_water', to: 'e1_c_produce', evidence: ['e1_f_water'] },
    { from: 'e1_f_farm', to: 'e1_c_produce', evidence: ['e1_f_farm'] },
    { from: 'e1_f_cold', to: 'e1_c_store', evidence: ['e1_f_cold'] },
    { from: 'e1_f_truck', to: 'e1_c_deliver', evidence: ['e1_f_truck'] },
    { from: 'e1_f_shelf', to: 'e1_c_produce', evidence: ['e1_f_shelf', 'e1_f_farm'] },
    { from: 'e1_c_produce', to: 'e1_i_short', evidence: ['e1_f_shelf'] },
    { from: 'e1_c_store', to: 'e1_i_short', evidence: ['e1_f_cold'] },
    { from: 'e1_c_store', to: 'e1_i_waste', evidence: ['e1_f_cold'] },
    { from: 'e1_c_deliver', to: 'e1_i_short', evidence: ['e1_f_truck', 'e1_f_eat'] },
    { from: 'e1_c_produce', to: 'e1_i_price', evidence: ['e1_f_shelf'] },
  ],
  contra: [
    { from: 'e1_f_eat', to: 'e1_c_eatmore', evidence: ['e1_f_eat'], note: '家庭の記録では、1人が食べる量は去年と同じだった' },
    { from: 'e1_f_shelf', to: 'e1_c_eatmore', evidence: ['e1_f_eat'], note: '食べる量は同じ。市場に入る量が少ないのが問題だった' },
  ],
  mainCauses: ['e1_c_produce', 'e1_c_store', 'e1_c_deliver'],
};

const S2: BoardDef = {
  stageId: 'stage02',
  nodes: [
    n('stage02', 'e2_f_tap', 'fact', '蛇口の水は茶色く、少ししか出ない'),
    n('stage02', 'e2_f_river', 'fact', '川の水はたっぷりあるが、にごっている'),
    n('stage02', 'e2_f_spring', 'fact', 'わき水はすきとおっているが、少ししかない'),
    n('stage02', 'e2_f_lab', 'fact', '実験：しずめる→こす→消毒 の順で、飲める水になった'),
    n('stage02', 'e2_f_use', 'fact', '実験：飲み水の基準に合わない水でも、畑・工場なら使える'),
    n('stage02', 'e2_f_leak', 'fact', '古い水道管から、送った水の半分がもれている'),
    n('stage02', 'e2_c_purify', 'cause', '安全な飲み水をつくる力が足りない'),
    n('stage02', 'e2_c_leak', 'cause', '水道管から水がもれている'),
    n('stage02', 'e2_c_reuse', 'cause', '使い道に合わせて水を分けて使えていない'),
    n('stage02', 'e2_c_amount', 'cause', '川の水の量そのものが足りない（うわさ）'),
    n('stage02', 'e2_i_homes', 'impact', '家庭で安全な飲み水が足りない'),
    n('stage02', 'e2_i_farm', 'impact', '畑の水が足りない'),
    n('stage02', 'e2_i_work', 'impact', '工場の仕事に影響する'),
  ],
  truth: [
    { from: 'e2_f_tap', to: 'e2_c_purify', evidence: ['e2_f_tap'] },
    { from: 'e2_f_lab', to: 'e2_c_purify', evidence: ['e2_f_lab'] },
    { from: 'e2_f_spring', to: 'e2_c_purify', evidence: ['e2_f_spring'] },
    { from: 'e2_f_leak', to: 'e2_c_leak', evidence: ['e2_f_leak'] },
    { from: 'e2_f_tap', to: 'e2_c_leak', evidence: ['e2_f_leak'] },
    { from: 'e2_f_use', to: 'e2_c_reuse', evidence: ['e2_f_use'] },
    { from: 'e2_c_purify', to: 'e2_i_homes', evidence: ['e2_f_tap'] },
    { from: 'e2_c_leak', to: 'e2_i_homes', evidence: ['e2_f_leak'] },
    { from: 'e2_c_leak', to: 'e2_i_farm', evidence: ['e2_f_leak'] },
    { from: 'e2_c_reuse', to: 'e2_i_farm', evidence: ['e2_f_use'] },
    { from: 'e2_c_reuse', to: 'e2_i_work', evidence: ['e2_f_use'] },
    { from: 'e2_c_leak', to: 'e2_i_work', evidence: ['e2_f_leak'] },
  ],
  contra: [
    { from: 'e2_f_river', to: 'e2_c_amount', evidence: ['e2_f_river'], note: '川の水はたっぷりあった。量より「安全かどうか」が問題' },
    { from: 'e2_f_tap', to: 'e2_c_amount', evidence: ['e2_f_river'], note: '川には水がたっぷり。蛇口に来るまでに何かが起きている' },
  ],
  mainCauses: ['e2_c_purify', 'e2_c_leak', 'e2_c_reuse'],
};

const S3: BoardDef = {
  stageId: 'stage03',
  nodes: [
    n('stage03', 'e3_f_forecast', 'fact', '予報：昼は晴れ、夕方から日が弱くなる'),
    n('stage03', 'e3_f_plant', 'fact', '古い発電所は、どの時間も 40 しかつくれない'),
    n('stage03', 'e3_f_homes', 'fact', '家庭は夕方に 35 使う（朝15・昼5・夜25）'),
    n('stage03', 'e3_f_factory', 'fact', '工場は昼に 30 使う（夜は0）'),
    n('stage03', 'e3_f_hospital', 'fact', '病院の機械は一日中 15 の電気を使う'),
    n('stage03', 'e3_f_use', 'fact', '制御室の記録：時間によって、使う量が大きくちがう'),
    n('stage03', 'e3_c_gen', 'cause', '時間によって、発電が使う量に足りない'),
    n('stage03', 'e3_c_store', 'cause', '余った電気を ためておけない'),
    n('stage03', 'e3_c_shift', 'cause', '電気を使う時間が 夕方に重なる'),
    n('stage03', 'e3_c_allday', 'cause', '一日中ずっと同じだけ足りない（うわさ）'),
    n('stage03', 'e3_i_hospital', 'impact', '病院の機械が止まるおそれ'),
    n('stage03', 'e3_i_homes', 'impact', '夕ごはんや おふろの時間に困る'),
    n('stage03', 'e3_i_factory', 'impact', '工場の仕事が止まるおそれ'),
  ],
  truth: [
    { from: 'e3_f_forecast', to: 'e3_c_gen', evidence: ['e3_f_forecast'] },
    { from: 'e3_f_plant', to: 'e3_c_gen', evidence: ['e3_f_plant'] },
    { from: 'e3_f_hospital', to: 'e3_c_gen', evidence: ['e3_f_hospital'] },
    { from: 'e3_f_use', to: 'e3_c_store', evidence: ['e3_f_use', 'e3_f_forecast'] },
    { from: 'e3_f_forecast', to: 'e3_c_store', evidence: ['e3_f_forecast'] },
    { from: 'e3_f_homes', to: 'e3_c_shift', evidence: ['e3_f_homes'] },
    { from: 'e3_f_factory', to: 'e3_c_shift', evidence: ['e3_f_factory'] },
    { from: 'e3_f_use', to: 'e3_c_shift', evidence: ['e3_f_use'] },
    { from: 'e3_c_gen', to: 'e3_i_hospital', evidence: ['e3_f_hospital'] },
    { from: 'e3_c_store', to: 'e3_i_hospital', evidence: ['e3_f_hospital'] },
    { from: 'e3_c_gen', to: 'e3_i_homes', evidence: ['e3_f_homes'] },
    { from: 'e3_c_shift', to: 'e3_i_homes', evidence: ['e3_f_homes'] },
    { from: 'e3_c_shift', to: 'e3_i_factory', evidence: ['e3_f_factory'] },
    { from: 'e3_c_store', to: 'e3_i_factory', evidence: ['e3_f_factory'] },
  ],
  contra: [
    { from: 'e3_f_plant', to: 'e3_c_allday', evidence: ['e3_f_homes'], note: '家庭の電気は時間でちがう。足りないのは決まった時間だった' },
    { from: 'e3_f_use', to: 'e3_c_allday', evidence: ['e3_f_use'], note: '使う量は時間で大きくちがう、と記録にある' },
  ],
  mainCauses: ['e3_c_gen', 'e3_c_store', 'e3_c_shift'],
};

const BOARD_NAV: [string, string, string] = [
  '目的：なぜ町が困っているのか、記録をもとに「事実 → 原因 → 影響」でつなごう。',
  '操作：カードを1まいえらび、となりの列のカードをえらぶと矢印になる。もう一度えらぶと外せる。',
  '見るところ：原因カードの ◀▶ が両方つけば、その原因はつながった。（うわさ）のカードは本当かな？',
];
const PUZZLE_NAV: [string, string, string] = [
  '目的：ボードでつないだ3つの原因に、それぞれ解決の担当を決めよう。',
  '操作：下のピースをえらんで、主担当の枠か「協力」の枠をタップ。協力チップは2まいまで。',
  '見るところ：予算のチップ、協力の上限、ミラリンクの★。予想してから実行じゃ。',
];

export const EARLY: Record<EarlyId, EarlyStage> = {
  stage01: {
    id: 'stage01', key: 's1', board: S1,
    slotCause: { produce: 'e1_c_produce', store: 'e1_c_store', deliver: 'e1_c_deliver' },
    units: { main: 'パズルでは、食べものを「マス」で数える（作戦の骨組みを考えるための目安。くわしい人数は次の「物流ライン」でためす）。', goal: '町に届く食べものを 8マス以上に', transfer: '別の日：配送車が1台使えない日（運べる量 −1マス）' },
    metrics: [['made', 'つくれた', 'マス'], ['stored', '保存できた', 'マス'], ['sent', '町に届いた', 'マス']],
    src: {
      e1_f_water: { ids: ['d_water'], where: '畑（水源の記録）' }, e1_f_farm: { ids: ['d_farm', 't_farmer'], where: '畑（畑の記録・ゴロウさん）' },
      e1_f_cold: { ids: ['d_cold', 't_keeper'], where: '倉庫（温度計・サエさん）' }, e1_f_truck: { ids: ['d_truck'], where: '配送センター（運行表）' },
      e1_f_shelf: { ids: ['d_shelf', 't_shop'], where: '市場（入荷と廃棄の札・ミドリさん）' }, e1_f_eat: { ids: ['d_eat'], where: '家庭（食事の記録）' },
    },
    nav: { board: BOARD_NAV, puzzle: PUZZLE_NAV },
  },
  stage02: {
    id: 'stage02', key: 's2', board: S2,
    slotCause: { purify: 'e2_c_purify', repair: 'e2_c_leak', reuse: 'e2_c_reuse' },
    units: { main: 'パズルでは、水を「マス」で数える（作戦の骨組みの目安。くわしい水の道は次の「水の道の設計」でためす）。', goal: '家庭の飲み水 4マスを守り、使えた水の合計を 8マス以上に', transfer: '別の日：検査ずみの水源が1マスへる日' },
    metrics: [['safe_delivered', '届いた安全な水', 'マス'], ['homes', '家庭の飲み水', 'マス'], ['total', '使えた水の合計', 'マス']],
    src: {
      e2_f_tap: { ids: ['x_tap'], where: '村の蛇口' }, e2_f_river: { ids: ['x_river'], where: '村の川' }, e2_f_spring: { ids: ['x_spring'], where: '村のわき水' },
      e2_f_lab: { ids: ['x_order'], where: '水の実験室（浄水の順番）' }, e2_f_use: { ids: ['x_need', 'x_order'], where: '水の実験室' }, e2_f_leak: { ids: ['x_leak'], where: '村の古い水道管' },
    },
    nav: { board: BOARD_NAV, puzzle: PUZZLE_NAV },
  },
  stage03: {
    id: 'stage03', key: 's3', board: S3,
    slotCause: { generate: 'e3_c_gen', store: 'e3_c_store', shift: 'e3_c_shift' },
    units: { main: 'パズルでは、電気を時間帯（朝・昼・夕方・夜）ごとの「マス」で数える（目安。くわしくは次の「計画」と「1日を動かす」でためす）。', goal: '足りない電気を 1マス以下に、病院は 0マスに', transfer: '別の日：昼の発電が1マスへる日' },
    metrics: [['shortage', '足りなかった電気', 'マス'], ['hospital_shortage', '病院で足りなかった電気', 'マス']],
    src: {
      e3_f_forecast: { ids: ['y_forecast'], where: '制御室（予報）' }, e3_f_plant: { ids: ['y_plant'], where: '古い発電所のメーター' },
      e3_f_homes: { ids: ['u_homes'], where: '家の電気メーター' }, e3_f_factory: { ids: ['u_factory'], where: '工場のメーター' },
      e3_f_hospital: { ids: ['y_hospital'], where: '病院' }, e3_f_use: { ids: ['y_use'], where: '制御室（使用量の記録）' },
    },
    nav: { board: BOARD_NAV, puzzle: PUZZLE_NAV },
  },
};
