// Clue cards gathered by interviews (testimony) and investigation (evidence).
// kind: fact = observed fact, data = measured number, guess = prediction, constraint = condition for the solution
export type ClueKind = 'fact' | 'data' | 'guess' | 'constraint';

export interface ClueDef {
  id: string;
  stage: 'prologue' | 'stage01' | 'stage02' | 'stage03';
  title: string;
  text: string;
  kind: ClueKind;
  source: string;
  /** board node this clue supports */
  node?: string;
  icon: 'drop' | 'leaf' | 'box' | 'truck' | 'shelf' | 'coin' | 'home' | 'tree' | 'bolt' | 'gear' | 'chart' | 'heart';
}

export const KIND_LABEL: Record<ClueKind, string> = { fact: '事実', data: 'データ', guess: '予想', constraint: '条件' };
/** Which part of the problem a clue is about (used to auto-sort the adventure note). */
export const NODE_LABEL: Record<string, string> = { water: '水', labor: '畑・人手', loss: '保管・配送', price: 'お店・ねだん', household: 'くらし', env: '自然', shortage: '食料不足', safe: '安全な水', health: '健康', dirty: '川・水道管', spring: 'わき水', make: 'つくる（発電）', use: '使い方', peak: '時間帯' };
/** Short toast shown when a clue is found: what it is and where the note filed it. */
export function clueToast(c: ClueDef | undefined, id: string): string {
  if (!c) return `ノートに記録した！（${id}）`;
  const where = c.node && NODE_LABEL[c.node] ? `「${NODE_LABEL[c.node]}」の話` : '';
  return `発見！「${c.title}」— ${KIND_LABEL[c.kind]}${where ? `・${where}` : ''}としてノートに記録`;
}

export const CLUES: ClueDef[] = [
  // prologue
  { id: 'p_shelf', stage: 'prologue', title: '空っぽの棚', text: 'ミラマートの野菜の棚が空っぽ。お客さんが困っている。', kind: 'fact', source: '店員のハナ', icon: 'shelf' },
  { id: 'p_boxes', stage: 'prologue', title: '倉庫に30箱', text: '野菜はちゃんとできていて、倉庫に30箱ある。', kind: 'fact', source: '農家のゲンさん', icon: 'box' },
  { id: 'p_lamp', stage: 'prologue', title: '故障ランプ', text: '電気は来ているのに、配送機械の赤いランプが光って止まっている。', kind: 'fact', source: '配送係のソラ', icon: 'gear' },
  // stage 01 testimony
  { id: 'k_water', stage: 'stage01', title: '水が足りない', text: '雨が少なくて、畑の水が足りない。畑を広げるだけでは育たない。', kind: 'fact', source: '農家のミドリさん', node: 'water', icon: 'drop' },
  { id: 'k_labor', stage: 'stage01', title: '人手が足りない', text: '働く人が少なくて、畑の管理が追いつかない。', kind: 'fact', source: '農業会社のタケダさん', node: 'labor', icon: 'leaf' },
  { id: 'k_loss', stage: 'stage01', title: '途中で傷む・運べない', text: '食料の一部が途中で傷んでしまう。配送車の量も足りない。', kind: 'fact', source: '配送担当のアカネさん', node: 'loss', icon: 'truck' },
  { id: 'k_price', stage: 'stage01', title: '値上げするかも', text: '仕入れが少なくなって、値段を上げるか悩んでいる。', kind: 'guess', source: '市場のマルさん', node: 'price', icon: 'coin' },
  { id: 'k_household', stage: 'stage01', title: '買える量が減った', text: '野菜が高くなって、買える量が減ってしまった。', kind: 'fact', source: 'ウメおばあちゃん', node: 'household', icon: 'home' },
  { id: 'k_env', stage: 'stage01', title: '森を守りたい', text: '森を全部畑にすると、生き物のすみかが減ってしまう。', kind: 'constraint', source: '環境研究者のシズク', node: 'env', icon: 'tree' },
  // stage 01 evidence
  { id: 'e_water60', stage: 'stage01', title: '水源の能力 60', text: '水源から送れる水は 60人分の作物を育てる量だけ。', kind: 'data', source: '水源の調査', node: 'water', icon: 'drop' },
  { id: 'e_channel', stage: 'stage01', title: '干上がった水路', text: '畑へつながる水路がカラカラに干上がっている。', kind: 'fact', source: '水路の調査', node: 'water', icon: 'drop' },
  { id: 'e_farm60', stage: 'stage01', title: '生産設備の能力 60', text: '今の畑と設備では、60人分までしかつくれない。', kind: 'data', source: '畑の調査', node: 'labor', icon: 'leaf' },
  { id: 'e_retention', stage: 'stage01', title: '保存率 80%', text: '倉庫で保管している間に、2割が傷んでしまう。', kind: 'data', source: '倉庫の調査', node: 'loss', icon: 'box' },
  { id: 'e_delivery70', stage: 'stage01', title: '配送能力 70', text: '今の配送車では、70人分までしか運べない。', kind: 'data', source: '配送車の調査', node: 'loss', icon: 'truck' },
  { id: 'e_shelf', stage: 'stage01', title: '市場の空の棚', text: '100人が暮らす地域なのに、48人分しか届いていない。', kind: 'fact', source: '市場の調査', node: 'shortage', icon: 'shelf' },
  { id: 'e_pricelog', stage: 'stage01', title: '仕入れ値の記録', text: 'この1か月で仕入れ値が少しずつ上がっている。', kind: 'data', source: '値札の記録', node: 'price', icon: 'chart' },
  // stage 02
  { id: 'w_village', stage: 'stage02', title: '安全な水が足りない', text: '村の井戸がかれて、川の水はにごって飲めない。', kind: 'fact', source: '村長のミナさん', node: 'safe', icon: 'drop' },
  { id: 'w_health', stage: 'stage02', title: 'おなかをこわす人', text: 'にごった水を飲んで体調をくずす人がいる。', kind: 'fact', source: '浄水研究所のカイ', node: 'health', icon: 'heart' },
  { id: 'w_river', stage: 'stage02', title: '川の水は多いけど…', text: '川の水は 120 あるが、にごっていてそのままでは使えない。古い水道管から 半分 もれている。', kind: 'data', source: '漁師のゲンさん', node: 'dirty', icon: 'drop' },
  { id: 'w_spring', stage: 'stage02', title: 'わき水は少しだけ', text: 'わき水はきれいだが 40 しかない。', kind: 'data', source: 'わき水の調査', node: 'spring', icon: 'drop' },
  { id: 'w_forest', stage: 'stage02', title: '森の近道', text: '森をぬける水道は安いが、木を切ることになる。', kind: 'constraint', source: '川の調査', node: 'env', icon: 'tree' },
  // stage 03
  { id: 'v_night', stage: 'stage03', title: '夕方・夜に停電', text: '夕方に電気を使う人が多く、夜は明かりがつかない。', kind: 'fact', source: '町長のハナさん', node: 'peak', icon: 'bolt' },
  { id: 'v_plant', stage: 'stage03', title: '古い発電所', text: '古い発電所は 40 しか発電できない。昼は電気があまる日もある。', kind: 'data', source: '発電所のタケダさん', node: 'make', icon: 'gear' },
  { id: 'v_waste', stage: 'stage03', title: 'つけっぱなし', text: 'だれもいない部屋の電気がつけっぱなし。', kind: 'fact', source: '町の子アカネ', node: 'use', icon: 'home' },
];

export const CLUE_MAP: Record<string, ClueDef> = Object.fromEntries(CLUES.map((c) => [c.id, c]));

export const STAGE01_TESTIMONY = CLUES.filter((c) => c.stage === 'stage01' && c.id.startsWith('k_')).map((c) => c.id);
export const STAGE01_EVIDENCE = CLUES.filter((c) => c.stage === 'stage01' && c.id.startsWith('e_')).map((c) => c.id);
/** Minimum needed to open the problem board (spec: 最低限の聞き込み・証拠) */
export const STAGE01_BOARD_REQ = { testimony: 4, evidence: 3 };
