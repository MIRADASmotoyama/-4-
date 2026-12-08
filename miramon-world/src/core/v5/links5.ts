// v5: the 13 Mira-Links as experiments. Flow: understand the two abilities → combine → predict → experiment (with / without,
// same plan, numbers from the region models) → discover the technology → use it in a region quest → learn the real-world
// use → battle move. No link is ever required to clear a region (unit tested).
import { s1Simulate } from './s1';
import { s2Simulate } from './s2';
import { s3Demand, s3Simulate, totalUse } from './s3';

export interface LinkSpec {
  id: string;
  /** what the combination means */
  meaning: string;
  /** the experiment shown before discovery */
  question: string;
  /** region + measured value */
  region: 'stage01' | 'stage02' | 'stage03';
  measure: string;
  unit: string;
  /** base plan for the experiment, and the card the link adds */
  plan: string[];
  card: string;
  scenario?: string;
  /** effect on the region quests (shown on the card) */
  questEffect: string;
  /** in the real world */
  real: string;
  /** what it does in boss battles (text, the numbers are in pack/miralinks.json) */
  battle: string;
}
export const LINK_SPECS: LinkSpec[] = [
  { id: 'agri-aqua', meaning: '育てる力＋水の力＝必要な所に水を送る「かんがい」', question: '水路で畑に水を送ると、食べられる量はどうなる？', region: 'stage01', measure: '食べられる量', unit: '人分', plan: ['m_agri', 'm_friz', 'm_logi', 'k_outlet'], card: 'l_agri-aqua', questEffect: '第1：水 +20／第2：点滴かんがいで畑の水 −10', real: '水路・ポンプ・点滴チューブで、作物の根元に必要な分だけ水を送る農業が世界中で使われている。', battle: 'アクアグロウ：ダメージ＋全員にバリア' },
  { id: 'agri-tech', meaning: '育てる力＋データの力＝センサーで管理する「スマート農業」', question: 'センサーで水やりを自動にすると、食べられる量はどうなる？', region: 'stage01', measure: '食べられる量', unit: '人分', plan: ['m_aqua', 'm_friz', 'm_logi', 'k_outlet'], card: 'l_agri-tech', questEffect: '第1：畑 +15', real: '土の水分や天気のデータを見て、水やりや肥料を調整する。少ない人数で広い畑を管理できる。', battle: '分析しながらこうげき' },
  { id: 'agri-seed', meaning: '育てる力＋種の研究＝土地に合う品種を選ぶ農業', question: '少ない水で育つ品種にすると、雨が少ない年の食べられる量はどうなる？', region: 'stage01', measure: '雨が少ない年の食べられる量', unit: '人分', plan: ['m_agri', 'm_friz', 'm_logi', 'k_outlet', 'w_pond'], card: 'l_agri-seed', scenario: 'future', questEffect: '第1：必要な水 −1割／第2：畑の水 −8', real: '品種改良で、かわきや病気に強い作物が生まれている。', battle: '全員を回復' },
  { id: 'ener-friz', meaning: '電気の力＋冷やす力＝冷蔵保存', question: '電気で冷やす倉庫にすると、食べられる量はどうなる？', region: 'stage01', measure: '食べられる量', unit: '人分', plan: ['m_aqua', 'm_agri', 'm_logi', 'k_outlet'], card: 'l_ener-friz', questEffect: '第1：冷蔵室に入らない分も傷みにくい／第3：夜の冷やしすぎを減らす', real: '冷蔵・冷凍の倉庫で食べ物を低い温度に保ち、捨てる量をへらす。', battle: '全員にバリア' },
  { id: 'friz-logi', meaning: '冷やす力＋運ぶ力＝コールドチェーン（低温物流）', question: '冷やしたまま直送すると、食べられる量はどうなる？', region: 'stage01', measure: '食べられる量', unit: '人分', plan: ['m_aqua', 'm_agri', 'm_logi', 'k_outlet'], card: 'l_friz-logi', questEffect: '第1：冷やしたまま 20人分を直送', real: '生産地から店まで、ずっと低い温度のまま運ぶしくみ。', battle: '妨害＋ダメージ' },
  { id: 'link-tech', meaning: 'つなぐ力＋データの力＝IoT（ものをネットでつなぐ）', question: '水道管にセンサーをつなぐと、家庭・畑・工場に届く水はどうなる？', region: 'stage02', measure: '届いた水（全体）', unit: '', plan: ['src_spring', 'm_aqua', 'p_fix'], card: 'l_link-tech', questEffect: '第2：もれ −8%／第3：夕方・夜のむだ −5', real: '機械や設備をネットでつなぎ、はなれた所から様子を見る・動かす技術。', battle: '次の行動を読む' },
  { id: 'dro-gear', meaning: '空から見る力＋機械の力＝ドローンで設備点検', question: 'ドローンで水道管を見回ると、届く水はどうなる？', region: 'stage02', measure: '届いた水（全体）', unit: '', plan: ['src_spring', 'm_aqua', 'p_fix'], card: 'l_dro-gear', questEffect: '第2：もれ −6%・維持費 −1／第3：発電 +10%', real: '高い所や遠い所の設備をドローンで点検し、こわれる前に直す。', battle: '妨害' },
  { id: 'gear-tech', meaning: 'ものづくりの力＋データの力＝自動制御', question: 'ポンプを自動で調整すると、届く水はどうなる？', region: 'stage02', measure: '届いた水（全体）', unit: '', plan: ['src_spring', 'm_aqua', 'p_fix'], card: 'l_gear-tech', questEffect: '第2：水圧を調整して もれ −5%／第3：工場の昼の使用 −5', real: 'センサーとロボットで、機械を正確に・むだなく動かす。', battle: 'ダメージ' },
  { id: 'cure-logi', meaning: 'いやす力＋運ぶ力＝医療物資をすばやく届ける', question: '給水車で病院と家庭にのめる水を運ぶと、家庭に届く水はどうなる？（雨が降らない週）', region: 'stage02', measure: '家庭に届くのめる水', unit: '', plan: ['src_spring', 'cl_sand', 'p_fix'], card: 'l_cure-logi', scenario: 'drought', questEffect: '第2：のめる水 10 を管を通さず届ける', real: '薬・ワクチン・水などを、必要な所へ温度を守って届ける物流。', battle: '全員を回復' },
  { id: 'cure-link', meaning: 'いやす力＋つなぐ力＝遠隔医療', question: '遠くから健康相談・見守りができると、町の夜に使う電気はどうなる？', region: 'stage03', measure: '夜に使う電気', unit: '', plan: ['m_ener', 'b_batt'], card: 'l_cure-link', questEffect: '第2：住民の健康を見守る（住民への影響）／第3：病院の夜 −3', real: 'ビデオ通話やデータで、はなれた地域でも医師に相談できる。', battle: '全員を回復' },
  { id: 'aqua-ener', meaning: '流れる水＋電気の力＝水力発電', question: '水力発電を足すと、足りない電気はどうなる？（くもり・夕方から強い風の日）', region: 'stage03', measure: '足りない電気（1日）', unit: '', plan: ['m_ener', 'b_batt'], card: 'l_aqua-ener', questEffect: '第3：いつでも +10（天気に左右されにくい）', real: '水が高い所から流れる力で発電する。ダムや小さな川の水力発電がある。', battle: 'ダメージ' },
  { id: 'ener-tech', meaning: '電気の力＋データの力＝スマートグリッド', question: '使う時間をデータで調整すると、足りない電気はどうなる？', region: 'stage03', measure: '足りない電気（1日）', unit: '', plan: ['m_ener', 'b_batt'], card: 'l_ener-tech', questEffect: '第3：夕方の使用 10 を昼へ・むだ −5', real: 'つくる量と使う量を時間ごとに見て、電気をちょうどよく配る電力網。', battle: '蓄電を止める' },
  { id: 'coin-tech', meaning: 'お金の力＋データの力＝お金の管理アプリ', question: 'お金の管理アプリで、毎月の維持費はどうなる？', region: 'stage01', measure: '毎月の維持費', unit: 'ミラ', plan: ['w_pump', 's_fridge', 'd_truck'], card: 'l_coin-tech', questEffect: '第1〜3：毎月の維持費 −3（続けやすさ）', real: 'スマートフォンなどで支払いや予算を記録・計画する。', battle: '連携ゲージ +' },
];
export const LINK_SPEC_MAP: Record<string, LinkSpec> = Object.fromEntries(LINK_SPECS.map((l) => [l.id, l]));

/** With / without numbers for the experiment (from the same models the quests use). */
export function experiment(id: string): { without: number; with: number; better: 'up' | 'down' | 'same'; lowerBetter: boolean } {
  const l = LINK_SPEC_MAP[id];
  let a = 0; let b = 0; let lowerBetter = false;
  if (l.region === 'stage01') {
    const cond = l.scenario === 'future' ? { demand: 120, waterMul: 0.8 } : {};
    if (l.measure === '毎月の維持費') { a = s1Simulate(l.plan).upkeep; b = s1Simulate([...l.plan, l.card]).upkeep; lowerBetter = true; }
    else { a = s1Simulate(l.plan, cond).eaten; b = s1Simulate([...l.plan, l.card], cond).eaten; }
  } else if (l.region === 'stage02') {
    const sc = (l.scenario ?? 'normal') as 'normal' | 'drought';
    if (l.measure.startsWith('家庭')) { a = s2Simulate(l.plan, sc).homes; b = s2Simulate([...l.plan, l.card], sc).homes; }
    else { a = s2Simulate(l.plan, sc).served; b = s2Simulate([...l.plan, l.card], sc).served; }
  } else if (l.measure === '夜に使う電気') {
    a = totalUse(s3Demand(l.plan), 'night'); b = totalUse(s3Demand([...l.plan, l.card]), 'night'); lowerBetter = true;
  } else {
    a = s3Simulate(l.plan, 'cloudy_windy').short; b = s3Simulate([...l.plan, l.card], 'cloudy_windy').short; lowerBetter = true;
  }
  const diff = b - a;
  const better = diff === 0 ? 'same' : (lowerBetter ? diff < 0 : diff > 0) ? 'up' : 'down';
  return { without: a, with: b, better, lowerBetter };
}
export const PRED_OPTS = [
  { id: 'up', label: 'よくなる' },
  { id: 'same', label: '変わらない' },
  { id: 'down', label: 'わるくなる' },
];
