// 2026-12-07 事前学習「ミラモン投資タイムトラベル」（練習用マネー・保存されるのは記録だけ）。
// MIRADAS「タイムトラベラー投資家！」の進め方（時代を知る → 3人の話 → 1,000ずつ預ける → 結果 → なぜ？ → 次の時代へ）を、
// ミラワールドの昔の4つの時代とミラモンの事業に置きかえたもの。数字は学習用の架空の値で、乱数なし。
// 貯金（コインモンのちょきん箱）は「減らないけれど増えない」：利息・追加通貨は足さない（パックのルール）。
import type { QuizItem } from './pack';

export const PL_START = 3000;
/** v4.1: shown on every page — this journey is fictional Miraworld history (learning only). */
export const PL_FICTION = 'これはミラワールドの「架空の歴史」です（学習用）。本当の歴史や、実在の会社とは関係ありません。';
/** v4.1: profit example (sales − costs). The same sales can give a much smaller profit when costs rise. */
export const PL_PROFIT = { sales: 100, cost: 80, profit: 20, costUp: 95, profitUp: 5 };
/** v4.1: "a business that supports daily life" is not a guarantee. */
export const PL_NOT_SAFE = 'くらしを支える事業でも、時代によってはへることがある。「安定」は「ぜったいへらない」という意味ではないよ。';
/** v4.1: the savings box is 0% (never more, never less) — it is not a real bank account. */
export const PL_SAVINGS_NOTE = 'ちょきん箱は 0%（へらないけれど、ふえない）。本物の銀行の預金とはちがうよ（銀行では利息がつくことがある）。';
export const PL_STEP = 1000;

export interface PlChoice { key: 'a' | 'b' | 's'; tag: string; name: string; monster: string | null; talk: string; pct: number; why: string }
export interface PlEra { id: string; no: number; title: string; years: string; scene: string; slot: string; fallback: string; news: string[]; choices: PlChoice[]; after?: string; quiz: QuizItem }

const SAVE = (talk: string, why: string): PlChoice => ({ key: 's', tag: 'ちょきん箱', name: 'コインモンのちょきん箱', monster: 'coin', talk, pct: 0, why });

export const PL_ERAS: PlEra[] = [
  {
    id: 'era1', no: 1, title: 'ミラタウンができたころ', years: 'むかしむかし', scene: '町に家やお店がどんどん建って、人もふえていった。', slot: 'tt.era1', fallback: 'assets/regions/prologue.webp',
    news: ['新しい家が毎月ふえている', '夜も明るい町にしたい人が多い', '食べものを運ぶ量もふえている'],
    choices: [
      { key: 'a', tag: '設備を一気にふやす事業', name: 'エネルモンの「発電所」事業', monster: 'ener', talk: '新しい発電所をどんどん建てるよ！ 町が大きくなれば、電気はもっと必要になるはず！', pct: 50, why: '家やお店がふえて、電気を使う量が一気にふえた。' },
      { key: 'b', tag: '毎日のくらしを支える事業', name: 'ロジモンの「食べもの配送」事業', monster: 'logi', talk: '毎日決まった道で、ていねいに配送を続けるよ。大きくはふえないけど、止まらない仕事さ。', pct: 20, why: '人がふえて、配送の量も少しずつふえた。' },
      SAVE('ちょきん箱に入れたお金は、へらないよ。そのかわり、ふえもしないんだ。', 'ちょきん箱はへらないけれど、ふえない。'),
    ],
    quiz: { id: 'prelearn.era1', prompt: 'この時代、「発電所」事業が大きくのびたのはなぜ？', options: ['町が大きくなって電気がたくさん必要になったから', 'くじ引きで決まったから', '貯金をした人が多かったから'], answerIndex: 0, explanation: '社会の変化（町が大きくなる）で、必要とされる仕事がのびた。' },
  },
  {
    id: 'era2', no: 2, title: '大かんばつの年', years: 'すこしむかし', scene: '雨がほとんどふらず、畑の水が足りなくなった。', slot: 'tt.era2', fallback: 'assets/v4/restore/aquavalley_before.webp',
    news: ['川の水が半分になった', '畑を広げる計画が話題', '水路を守る人が足りない'],
    choices: [
      { key: 'a', tag: '畑を一気に広げる事業', name: 'アグリモンの「畑を広げる」事業', monster: 'agri', talk: '畑を2倍に広げるぞ！ うまくいけば、作物がたくさんとれる！', pct: -30, why: '水が足りなくて、広げた畑で作物が育たなかった。' },
      { key: 'b', tag: '水を守って届ける事業', name: 'アクアモンの「水とどけ」事業', monster: 'aqua', talk: '水路をていねいに守って、少ない水でも町と畑に届けるよ。', pct: 10, why: '水が足りない時ほど、水を届ける仕事が必要とされた。' },
      SAVE('こまった時代でも、ちょきん箱のお金はへらないよ。', 'ちょきん箱はへらなかった。'),
    ],
    quiz: { id: 'prelearn.era2', prompt: '「畑を広げる」事業が下がったのはなぜ？', options: ['畑の名前が変わったから', '水が足りず作物が育たなかったから', 'お金を出した人が少なかったから'], answerIndex: 1, explanation: '同じ事業でも、社会や自然の変化で結果が変わる。一気に広げる事業は、うまくいかない時の下がり方も大きい。' },
  },
  {
    id: 'era3', no: 3, title: 'ロボットブーム', years: 'ちょっとむかし', scene: 'みんながロボットをほしがって、ロボットの値段も人気もどんどん上がった。', slot: 'tt.era3', fallback: 'assets/v4/link/scene/gear-tech.webp',
    news: ['ロボットが毎日売り切れ', '「まだまだ上がる」という声', '電気代と人手の取り合いで、倉庫の費用が上がっている'],
    choices: [
      { key: 'a', tag: 'ブームの品を大量につくる事業', name: 'テックモンの「ロボット工場」事業', monster: 'tech', talk: 'ロボット工場を3つにふやすよ！ みんなほしがっているからね！', pct: 80, why: 'ブームでロボットがたくさん売れた。' },
      { key: 'b', tag: '食べものを冷やして守る事業', name: 'フリズモンの「れいぞう倉庫」事業', monster: 'friz', talk: '食べものを冷やして長持ちさせる仕事は、ブームでもふだんでも必要だよ。でも、電気代が上がっているのが心配……。', pct: -10, why: 'ロボット工場に電気と人手が集まり、倉庫を動かす電気代と人件費が上がった。売上は前と同じでも費用がふえて利益がへり、評価が下がった（くらしを支える事業でも、へる時代がある）。' },
      SAVE('ブームのときも、ちょきん箱はかわらないよ。', 'ちょきん箱はかわらなかった。'),
    ],
    after: 'でも、時代の終わりに合図が…「ロボットの売れ残りがふえはじめた」。人気が急に上がったものは、急に下がることもある。',
    quiz: { id: 'prelearn.era3', prompt: '時代の終わりの合図から、次に気をつけることは？（れいぞう倉庫も、費用が上がって利益がへったね）', options: ['人気が急に上がったものは、急に下がることもある', 'ロボットはずっと売れ続ける', '貯金はかならずへる'], answerIndex: 0, explanation: 'ブームのあとは下がることがある。だから「なぜ上がっているのか」を見ることが大切。' },
  },
  {
    id: 'era4', no: 4, title: 'つながる時代', years: 'すこし前', scene: 'ロボットブームが終わった。町では、遠くの人と通信でつながる仕事が話題になりはじめた。', slot: 'tt.era4', fallback: 'assets/v4/link/scene/link-tech.webp',
    news: ['ロボットの売れ残りがふえている', '遠くの町と画面で話せるようになった', '病院や学校も通信を使いはじめた'],
    choices: [
      { key: 'a', tag: '前の時代の人気事業', name: 'テックモンの「ロボット工場」事業', monster: 'tech', talk: 'ロボット工場をもっと大きくするよ！ 前の時代はあんなに売れたんだから！', pct: -40, why: 'ブームが終わって売れ残りがふえ、工場の評価が下がった。' },
      { key: 'b', tag: '新しく生まれた事業', name: 'リンクモンの「通信ネットワーク」事業', monster: 'link', talk: '町と町、病院と家を通信でつなぐよ。まだ小さい仕事だけど、これから必要になるはず！', pct: 40, why: '通信を使う人や場所が一気にふえた。' },
      SAVE('この時代も、ちょきん箱はへらないし、ふえないよ。', 'ちょきん箱はかわらなかった。'),
    ],
    quiz: { id: 'prelearn.era4', prompt: 'ロボット工場が下がって、通信の事業がのびたのはなぜ？', options: ['毎回くじで決まるから', 'ブームが終わり、社会で必要とされる仕事が変わったから', '貯金した人がふえたから'], answerIndex: 1, explanation: '前の時代に人気だったものが、次の時代も人気とはかぎらない。社会の変化と「合図」を見ると、結果の理由が見えてくる。' },
  },
];

export const PL_LESSON: QuizItem = {
  id: 'prelearn.lesson', prompt: 'この旅でわかったことは？（いちばん近いものを1つ）',
  options: ['時代（社会の変化）によって、のびる事業が入れかわる', 'いつも同じ事業がいちばんふえる', 'ちょきん箱がいつもいちばんふえる'], answerIndex: 0,
  explanation: '「どこが一番もうかるか」より、「なぜそこを選んだか」を自分の言葉で言えることが大切。分けて預けると、大きく下がる時代のえいきょうを小さくできる。',
};

export type PlAlloc = { a: number; b: number; s: number };

const roundHalfUp = (x: number) => Math.floor(x + 0.5 + 1e-9);

/** Units of 1,000 the player places this era; the remainder (端数) stays in the savings box automatically. */
export function plUnits(money: number) {
  return Math.floor(money / PL_STEP);
}

/** Settle one era: each part changes by its choice's percentage (half-up per part). Deterministic. */
export function plSettle(era: PlEra, money: number, alloc: PlAlloc) {
  const units = plUnits(money);
  if (alloc.a + alloc.b + alloc.s !== units || alloc.a < 0 || alloc.b < 0 || alloc.s < 0) throw new Error('allocation must place every unit');
  const loose = money - units * PL_STEP;
  const parts = era.choices.map((c) => {
    const put = alloc[c.key] * PL_STEP + (c.key === 's' ? loose : 0);
    return { key: c.key, put, after: roundHalfUp(put * (1 + c.pct / 100)), pct: c.pct };
  });
  return { parts, total: parts.reduce((x, p) => x + p.after, 0) };
}

/** What the same journey would give with one fixed strategy (used for the comparison on the final page). */
export function plStrategy(kind: 'a' | 'b' | 's' | 'split') {
  let m = PL_START;
  for (const e of PL_ERAS) {
    const u = plUnits(m);
    const alloc: PlAlloc = kind === 'split' ? { a: Math.floor(u / 3), b: Math.floor(u / 3), s: u - 2 * Math.floor(u / 3) } : { a: kind === 'a' ? u : 0, b: kind === 'b' ? u : 0, s: kind === 's' ? u : 0 };
    m = plSettle(e, m, alloc).total;
  }
  return m;
}
