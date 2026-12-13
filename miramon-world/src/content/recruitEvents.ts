// Content for the quiz and crisis-battle recruit events. Short, tied to what the player just learned.
import type { MonsterId } from '../core/types';

export interface QuizDef {
  monster: MonsterId;
  title: string;
  help: string;
  theme: 'meadow' | 'forest' | 'farm' | 'lab';
  doneText: string;
  questions: { q: string; choices: { label: string; ok?: boolean; hint?: string }[]; why: string }[];
}

export const QUIZZES: Record<string, QuizDef> = {
  quiz_seed: {
    monster: 'seed',
    title: 'シードモンのたねクイズ',
    help: 'グリーンランドで聞いた話を思い出して答えよう。まちがえても何回でもOK！',
    theme: 'meadow',
    doneText: 'シードモンが心を開いてくれた！',
    questions: [
      {
        q: 'グリーンランドの畑には、水が60しか届いていない。どんな種を選ぶと、収穫を増やしやすいかな？',
        choices: [
          { label: '少ない水でも育つ種', ok: true },
          { label: '水をたくさん使う種', hint: '水が足りない畑では、たくさん水を使う作物はうまく育たないよ。' },
          { label: '花の色がきれいな種', hint: '色はすてきだけど、水が少ない問題は解決しないね。' },
        ],
        why: 'そのとおり！ 育つ場所の条件に合った種を選ぶことが大切なんだ。',
      },
      {
        q: '「かわきに強い」「病気に強い」など、育てやすい性質をもつ作物をつくる研究を何という？',
        choices: [
          { label: '品種改良', ok: true },
          { label: '水まき', hint: '水まきは毎日の世話。新しい作物をつくる研究ではないよ。' },
          { label: '配送', hint: '配送は、できた作物を運ぶ仕事だね。' },
        ],
        why: 'せいかい！ 品種改良には何年もかかるけれど、気候の変化に負けない作物をつくれるんだ。',
      },
    ],
  },
};

export interface BattlePhase {
  icon: string;
  text: string;
  /** what kind of work this moment needs (shown when a wrong ability is used) */
  need: string;
  /** monsters whose work fits, with the label of what they do */
  good: Partial<Record<MonsterId, string>>;
  goodWhy: string;
  ally: string;
  allyWhy: string;
  local?: string;
  localWhy?: string;
}
export interface BattleDef {
  ally: MonsterId;
  title: string;
  help: string;
  theme: 'ice' | 'cave' | 'factory' | 'farm';
  gaugeLabel: string;
  doneText: string;
  /** what other monsters try when their work does not fit */
  weak: Partial<Record<MonsterId, string>>;
  phases: BattlePhase[];
}

export const BATTLES: Record<string, BattleDef> = {
  battle_spoil: {
    ally: 'friz',
    title: '食料庫の危機！ 食べ物を守れ',
    help: '氷の洞窟の食料庫が温かくなって、食べ物が傷みそう！ ピンチごとに、合う力を選ぼう。',
    theme: 'ice',
    gaugeLabel: '傷む危険',
    doneText: '食べ物を守った！ フリズモンが仲間になった！',
    weak: { agri: '作物の元気をたしかめる', aqua: '水をまく', seed: '種をしらべる', dro: '空から見る', tech: '機械をしらべる', ener: '電気を送る', logi: '荷物を運ぶ' },
    phases: [
      {
        icon: 'scope',
        text: '食料庫がなんだか温かい……。どこから熱が来ているの？',
        need: 'まずは原因をしらべる力が必要だよ。',
        good: { tech: '温度センサーで原因をしらべる', dro: '空から熱いところをさがす' },
        goodWhy: '原因がわかった！ 食料庫の冷蔵装置が止まっていたんだ。',
        ally: '冷たい息で温度をはかる',
        allyWhy: 'フリズモンが温度を感じとった。冷蔵装置が止まっているみたい！',
        local: '倉庫番の人に話を聞く',
        localWhy: '倉庫番の人が教えてくれた。「朝から冷蔵装置の音がしないんだ」',
      },
      {
        icon: 'snow',
        text: '冷蔵装置が止まっている！ このままだと温度がどんどん上がる！',
        need: '温度を下げる力か、装置を動かす力が必要だよ。',
        good: { ener: '冷蔵装置に電気を送って動かす', tech: '装置の故障を直す', gear: '装置の部品を直す' },
        goodWhy: '装置が動き出した！ ひんやりした空気がもどってきた。',
        ally: '冷気で食料庫を冷やす',
        allyWhy: 'フリズモンの冷気で、食料庫の温度が下がった！',
      },
      {
        icon: 'box',
        text: '少し傷みかけた野菜がある！ 早くしないと捨てることになっちゃう！',
        need: '傷む前に使い道を考える力が必要だよ。',
        good: { logi: '傷む前に市場へ急いで運ぶ', agri: '元気な野菜と傷みかけを仕分ける' },
        goodWhy: '野菜をむだにせずにすんだ！ 冷やす・運ぶ・仕分ける、どれも食品ロスを減らす仕事なんだ。',
        ally: '冷やして鮮度を守る',
        allyWhy: '冷やしたことで、野菜が傷むのを止められた！ 温度を守ることが、食品ロスを減らすんだ。',
        local: '村の人に配って、今日のうちに食べてもらう',
        localWhy: '村の人がよろこんで持ち帰ってくれた。むだにせずにすんだ！',
      },
    ],
  },
};
