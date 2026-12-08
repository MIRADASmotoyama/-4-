// v5 (§6): regions are connected by cause → effect. Solving one region changes another; after a region is cleared a
// NEW problem appears (optional) that reuses the same model under changed conditions. Data-driven so later regions can
// add cards without changing the screens.
import type { SaveData } from '../types';
import type { RegionId } from '../v4';

export interface RegionLink { id: string; from: RegionId; to: RegionId; cause: string; effect: string; question: string; when: (s: SaveData) => boolean }
export const REGION_LINKS: RegionLink[] = [
  { id: 'rl_food_work', from: 'stage01', to: 'stage02', cause: 'グリーンランドの食べ物が届くようになった', effect: 'アクアバレーの人たちも野菜を買えるようになった。でも畑がふえると、水を使う量もふえる', question: '食べ物をたくさんつくると、水はどうなる？', when: (s) => s.stages.stage01 === 'cleared' },
  { id: 'rl_water_farm', from: 'stage02', to: 'stage01', cause: 'アクアバレーの水が安定した', effect: 'グリーンランドの畑に送れる水もふえ、雨が少ない年にそなえられる', question: '水が安定すると、食べ物の流れのどこが強くなる？', when: (s) => s.stages.stage02 === 'cleared' },
  { id: 'rl_power_cold', from: 'stage03', to: 'stage01', cause: 'ボルトマウンテンの電気が安定した', effect: '冷蔵倉庫を夜も動かせるので、食べ物が傷みにくくなる', question: '電気が止まると、食べ物の流れのどこが弱くなる？', when: (s) => s.stages.stage03 === 'cleared' },
  { id: 'rl_power_pump', from: 'stage03', to: 'stage02', cause: 'ボルトマウンテンの電気が安定した', effect: '浄水場やポンプを止めずに動かせる。でも電気を使う量もふえる', question: '水をきれいにするのに、電気はどう関わる？', when: (s) => s.stages.stage03 === 'cleared' },
];
export const linksOpen = (s: SaveData) => REGION_LINKS.filter((l) => l.when(s));

/** Optional post-clear problems: the same region model with changed conditions (quest "advanced" phase). */
export interface AfterProblem { id: string; stage: RegionId; title: string; text: string; scenario: string }
export const AFTER_PROBLEMS: AfterProblem[] = [
  { id: 'ap_s1_future', stage: 'stage01', title: '人がふえて、雨がへった年', text: '人が2割ふえ（120人）、雨が2割へった。今の作戦で、75人分以上 食べられる？', scenario: 'future' },
  { id: 'ap_s2_growth', stage: 'stage02', title: '村の人がふえた', text: '家庭で使う水が 52 にふえた。今の水の道で足りる？', scenario: 'growth' },
  { id: 'ap_s2_drought', stage: 'stage02', title: '雨が降らない週', text: '川の水が4割に。雨水もない。家庭の飲める水を守れる？', scenario: 'drought' },
  { id: 'ap_s3_sunny', stage: 'stage03', title: '晴れて風がない日', text: '天気が変わっても、病院と町の電気を守れる？', scenario: 'sunny' },
  { id: 'ap_s3_rainy', stage: 'stage03', title: '雨で風もない日', text: '太陽も風も弱い日。天気にたよらない工夫は？', scenario: 'rainy_calm' },
];
export const S1_FUTURE_GOAL = 75;
