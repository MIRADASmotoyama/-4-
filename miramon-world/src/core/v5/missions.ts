// v5: specialty missions. Each Miramon joins after a mission that USES its specialty (not a quiz score), and evolves after
// a different, applied mission with changed conditions. Steps are graded by rules (several answers can pass); a wrong answer
// explains what is off (not the answer) and can be retried. Pure data + graders (unit tested, incl. random-answer tests).
import type { MonsterId } from '../types';

export interface Check { ok: boolean; msg: string }
export interface Opt { id: string; label: string; note?: string }
export type Step =
  | { kind: 'allocate'; prompt: string; targets: Opt[]; total: number; unit: string; step: number; check: (v: Record<string, number>) => Check }
  | { kind: 'order'; prompt: string; items: Opt[]; check: (order: string[]) => Check }
  | { kind: 'sort'; prompt: string; items: Opt[]; bins: Opt[]; check: (m: Record<string, string>) => Check }
  | { kind: 'pick'; prompt: string; options: Opt[]; min: number; max: number; check: (ids: string[]) => Check; reveal?: (ids: string[]) => string };
export interface Mission {
  id: string;
  mon: MonsterId;
  kind: 'recruit' | 'evo';
  title: string;
  /** situation (short) */
  story: string;
  /** a small data table shown with the steps */
  table?: { head: string[]; rows: (string | number)[][] };
  steps: Step[];
  /** what the player learned (recorded as a discovery) */
  learn: string;
  hints: [string, string, string, string];
}
const ok = (msg: string): Check => ({ ok: true, msg });
const ng = (msg: string): Check => ({ ok: false, msg });
const same = (a: string[], b: string[]) => a.length === b.length && a.every((x) => b.includes(x));

export const MISSIONS: Mission[] = [
  // ------------------------------------------------------------------ テック：データ分析・異常発見
  {
    id: 'tech.r', mon: 'tech', kind: 'recruit', title: 'センサーの記録から異常を見つけよう',
    story: '畑の土の水分センサー。6日分の記録の中に、おかしな日がある。',
    table: { head: ['日', '天気', '土の水分', 'ポンプ'], rows: [['1日', '晴れ', 40, '動いた'], ['2日', '晴れ', 42, '動いた'], ['3日', 'くもり', 41, '動いた'], ['4日', '晴れ', 12, '止まった'], ['5日', '雨', 48, '動いた'], ['6日', '晴れ', 40, '動いた']] },
    steps: [
      { kind: 'pick', prompt: '異常な日はどれ？', min: 1, max: 1, options: ['1日', '2日', '3日', '4日', '5日', '6日'].map((x) => ({ id: x, label: x })),
        check: (ids) => (ids[0] === '4日' ? ok('4日だけ 12 と、ほかの日の3分の1以下になっている。') : ids[0] === '5日' ? ng('5日は雨なので水分が多いのは自然。ほかの日とくらべて「理由が説明できない」日をさがそう。') : ng('ほかの日とほぼ同じ数字だね。数字が大きくはずれている日は？')) },
      { kind: 'pick', prompt: '4日に水分が下がった原因は？（表の別の列も見よう）', min: 1, max: 1, options: [{ id: 'pump', label: 'ポンプが止まった' }, { id: 'sun', label: '晴れていたから' }, { id: 'sensor', label: 'センサーがこわれた' }, { id: 'crop', label: '作物が水を飲みすぎた' }],
        check: (ids) => (ids[0] === 'pump' ? ok('ポンプの列を見ると、4日だけ「止まった」。数字の変化と同じ日に起きたことが原因の候補になる。') : ids[0] === 'sun' ? ng('1日・2日・6日も晴れなのに水分は 40 前後。晴れだけでは説明できない。') : ng('その記録は表にない。表にある事実から考えよう。')) },
    ],
    learn: '異常は「ほかとくらべて説明できない数字」。同じ日に起きた別の記録をならべると、原因の候補が見つかる。',
    hints: ['数字が大きくちがう日はある？', '「土の水分」の列を上から見よう。', '40, 42, 41, 12… 1つだけ小さい。', '異常を見つけたら、同じ日の別の列（天気・ポンプ）と見くらべる。'],
  },
  {
    id: 'tech.e', mon: 'tech', kind: 'evo', title: '2つのグラフの関係を読もう',
    story: '倉庫の温度と、傷んだ野菜の量の記録。いつから、なぜ傷みがふえた？',
    table: { head: ['時刻', '温度', '傷んだ量'], rows: [['6時', 5, 0], ['8時', 5, 1], ['10時', 12, 1], ['12時', 18, 4], ['14時', 19, 9], ['16時', 6, 3]] },
    steps: [
      { kind: 'pick', prompt: '温度が上がりはじめたのは何時？', min: 1, max: 1, options: ['6時', '8時', '10時', '12時', '14時', '16時'].map((x) => ({ id: x, label: x })),
        check: (ids) => (ids[0] === '10時' ? ok('8時の 5 から 10時に 12 へ。ここで変化がはじまった。') : ng('温度の列で、前の時刻から急に上がったところをさがそう。')) },
      { kind: 'pick', prompt: '温度と傷んだ量の関係として正しいものは？', min: 1, max: 1, options: [{ id: 'lag', label: '温度が上がったあと、少しおくれて傷みがふえた' }, { id: 'same', label: '傷みがふえたから温度が上がった' }, { id: 'none', label: '関係はない' }, { id: 'cold', label: '温度が下がると傷みがふえる' }],
        check: (ids) => (ids[0] === 'lag' ? ok('10時に温度が上がり、12時・14時に傷みがふえた。温度は「原因の候補」になる。でも、先に変わっただけでは原因と決められない。ドアの記録など、別の情報でも確かめよう。') : ng('どちらが先に変わったか、時刻の順に見てみよう。')) },
      { kind: 'pick', prompt: '次に同じことを防ぐには、どのデータを毎日見るとよい？（2つ）', min: 2, max: 2, options: [{ id: 'temp', label: '倉庫の温度' }, { id: 'door', label: '冷蔵室のドアの開け閉め' }, { id: 'price', label: '野菜の値段' }, { id: 'weather', label: 'となり町の天気' }],
        check: (ids) => (same(ids, ['temp', 'door']) ? ok('温度と、その原因になりうるドアの記録。早く気づけば、傷む前に動ける。') : ng('傷みの「原因」に近いデータを選ぼう。')) },
    ],
    learn: '先に変わったものは、原因の候補をしぼる手がかり。ほかの記録（ドアの開け閉め・停電など）でも確かめてから、原因と考える。',
    hints: ['温度の列と傷んだ量の列、先に変わったのはどっち？', '時刻の順に、前とくらべて大きく変わったところを見よう。', '10時：温度 12（前は 5）。12時：傷み 4（前は 1）。', '先に変わったものは原因の候補。別の記録で確かめ、見張るなら候補側のデータ。'],
  },
  // ------------------------------------------------------------------ アグリ：農業計画
  {
    id: 'agri.r', mon: 'agri', kind: 'recruit', title: '畑に合う作物を植えよう',
    story: '3つの畑は、日当たりと水の量がちがう。それぞれに合う作物を植えて、収穫をふやそう。',
    table: { head: ['畑', '日当たり', '水'], rows: [['東の畑', 'よい', 'ふつう'], ['谷の畑', '少ない', '多い'], ['丘の畑', 'よい', '少ない']] },
    steps: [
      { kind: 'sort', prompt: '作物を畑に割り当てよう（1つの畑に1つ）', items: [{ id: 'tomato', label: 'トマト', note: '日光がたくさん必要・水ふつう' }, { id: 'lettuce', label: 'レタス', note: '日かげでも育つ・水が多い方がよい' }, { id: 'potato', label: 'イモ', note: '水が少なくても育つ' }], bins: [{ id: 'east', label: '東の畑' }, { id: 'valley', label: '谷の畑' }, { id: 'hill', label: '丘の畑' }],
        check: (m) => {
          const fit: Record<string, string[]> = { tomato: ['east', 'hill'], lettuce: ['valley'], potato: ['hill', 'east'] };
          const used = Object.values(m);
          if (new Set(used).size !== used.length || used.length < 3) return ng('1つの畑に1つずつ植えよう。');
          const bad = Object.entries(m).filter(([c, f]) => !fit[c].includes(f));
          return bad.length ? ng(`${bad.length}つの作物が、畑の条件に合っていない。作物の「必要なもの」と畑の表をくらべよう。`) : ok('作物の性質と畑の条件が合った。同じ広さでも収穫がふえる。');
        } },
    ],
    learn: '作物ごとに必要な日光・水がちがう。土地の条件に合わせて植えると、むだなく育つ。',
    hints: ['レタスはどんな場所でも育つ？', 'レタスは「日かげでも育つ・水が多い」。表で同じ条件の畑は？', '丘の畑は水が少ない → 水が少なくても育つ作物が合う。', '谷＝レタス。東と丘には、トマトとイモ（イモは丘が向いている）。'],
  },
  {
    id: 'agri.e', mon: 'agri', kind: 'evo', title: '限られた水で収穫を計画しよう',
    story: '雨が少ない年。水は 100 しかない。3つの作物に水を分けて、なるべく多くの人の食べ物をつくろう。',
    table: { head: ['作物', '水 10 あたりの収穫', '最低いる水'], rows: [['イモ', '6人分', 10], ['トマト', '4人分', 20], ['米', '3人分', 30]] },
    steps: [
      { kind: 'allocate', prompt: '水 100 を分けよう（10 ずつ）。どの作物も「最低いる水」より少ないと育たない（0 は植えない）。45人分以上つくれたら成功。', targets: [{ id: 'potato', label: 'イモ' }, { id: 'tomato', label: 'トマト' }, { id: 'rice', label: '米' }], total: 100, unit: '水', step: 10,
        check: (v) => {
          const min: Record<string, number> = { potato: 10, tomato: 20, rice: 30 };
          const per: Record<string, number> = { potato: 6, tomato: 4, rice: 3 };
          const sum = Object.values(v).reduce((a, b) => a + b, 0);
          if (sum > 100) return ng('水を 100 より多く使っている。');
          const dead = Object.entries(v).filter(([k, x]) => x > 0 && x < min[k]);
          if (dead.length) return ng('最低いる水より少ない作物がある。その水はむだになってしまう。');
          const food = Object.entries(v).reduce((a, [k, x]) => a + (x / 10) * per[k], 0);
          const kinds = Object.values(v).filter((x) => x > 0).length;
          if (food < 45) return ng(`つくれるのは ${food}人分。水 10 あたりの収穫を見くらべよう。`);
          return ok(`${food}人分つくれた${kinds >= 2 ? '。2種類以上植えたので、1つが病気になっても全部はなくならない' : '。1種類だけだと、病気や虫で全部だめになる心配もあるね'}。`);
        } },
    ],
    learn: '水が少ないときは「水あたりの収穫」が多い作物を中心に。いくつかの作物に分けると、失敗のリスクもへる。',
    hints: ['水 10 でいちばん多く収穫できるのは？', 'イモは水 10 で 6人分。米は 3人分。', 'イモに多めに、残りをトマトに……と計算してみよう。', 'イモ 70（42人分）＋トマト 30（12人分）＝54人分 など、いくつも答えがある。'],
  },
  // ------------------------------------------------------------------ エネル：発電・電力管理
  {
    id: 'ener.r', mon: 'ener', kind: 'recruit', title: '昼の電気を夜に回そう',
    story: '発電小屋の太陽光は、昼に 60 つくれるが夜は 0。昼は 30、夜は 25 使う。電池に何をためる？',
    steps: [
      { kind: 'allocate', prompt: '昼につくった 60 を「昼に使う」「電池にためる」に分けよう（5 ずつ）。電池は 40 まで。', targets: [{ id: 'use', label: '昼に使う（必要 30）' }, { id: 'store', label: '電池にためる（夜は 25 必要）' }], total: 60, unit: '電気', step: 5,
        check: (v) => {
          if ((v.store ?? 0) > 40) return ng('電池は 40 までしか入らない。');
          if ((v.use ?? 0) < 30) return ng('昼に使う分（30）が足りない。昼が停電してしまう。');
          if ((v.store ?? 0) < 25) return ng('夜に 25 必要なのに、ためた量が足りない。');
          return ok('昼の 30 を使い、残りをためて夜に回せた。つくる時間と使う時間のずれを電池でうめた。');
        } },
    ],
    learn: '太陽光は昼だけ。電池にためると、つくる時間と使う時間のずれをうめられる。',
    hints: ['夜に必要なのは何？', '昼に必要 30＋夜に必要 25＝55。つくれるのは 60。', '昼に使う 30、ためる 25 以上（40 まで）。', '昼 30・ためる 30、昼 35・ためる 25 など、条件に合えば OK。'],
  },
  {
    id: 'ener.e', mon: 'ener', kind: 'evo', title: '天気予報で発電の組み合わせを選ぼう',
    story: 'あしたは「くもり、夕方から強い風」。夕方に 50 の電気が必要。どれを動かす？（費用は少ない方がよい）',
    table: { head: ['発電', '晴れの昼', 'くもりの昼', '強い風', '費用'], rows: [['太陽光', 40, 15, '—', 10], ['風車', '—', '—', 35, 15], ['水力', 20, 20, 20, 20], ['燃料', 30, 30, 30, 25]] },
    steps: [
      { kind: 'pick', prompt: '夕方（風が強い・太陽なし）に 50 以上つくれて、費用が 40 以下の組み合わせを選ぼう', min: 1, max: 4, options: [{ id: 'solar', label: '太陽光' }, { id: 'wind', label: '風車' }, { id: 'hydro', label: '水力' }, { id: 'fuel', label: '燃料' }],
        check: (ids) => {
          const out: Record<string, number> = { solar: 0, wind: 35, hydro: 20, fuel: 30 };
          const cost: Record<string, number> = { solar: 10, wind: 15, hydro: 20, fuel: 25 };
          const e = ids.reduce((a, x) => a + out[x], 0);
          const c = ids.reduce((a, x) => a + cost[x], 0);
          if (e < 50) return ng(`夕方につくれるのは ${e}。太陽は夕方に出ていないね。`);
          if (c > 40) return ng(`費用が ${c}。もっと安い組み合わせはない？`);
          return ok(`夕方に ${e}、費用 ${c}。${ids.includes('fuel') ? '燃料は CO2 が出るので、風を使える日は風車も考えよう。' : '天気を読んで、風と水の力を使えた。'}`);
        } },
    ],
    learn: '自然の力の発電は天気しだい。予報を読んで、その日に強い発電を組み合わせる。',
    hints: ['夕方に太陽は出ている？', '強い風の日に強い発電は？', '風車 35＋水力 20＝55、費用 35。', '天気によって、使える発電がかわる。'],
  },
  // ------------------------------------------------------------------ ロジ：配送計画・優先順位
  {
    id: 'logi.r', mon: 'logi', kind: 'recruit', title: '届ける順番を決めよう',
    story: 'トラック1台で4か所へ。1か所に1時間かかる。9時に出発。しめきりに間に合う順番は？',
    table: { head: ['荷物', '届け先', 'しめきり'], rows: [['薬', '病院', '10時'], ['冷凍の魚', '食堂', '11時'], ['野菜', '市場', '13時'], ['本', '学校', '13時']] },
    steps: [
      { kind: 'order', prompt: '上から順に届ける（1件目は 10時に着く）', items: [{ id: 'med', label: '薬→病院（10時まで）' }, { id: 'fish', label: '冷凍の魚→食堂（11時まで）' }, { id: 'veg', label: '野菜→市場（13時まで）' }, { id: 'book', label: '本→学校（13時まで）' }],
        check: (o) => {
          const due: Record<string, number> = { med: 10, fish: 11, veg: 13, book: 13 };
          const late = o.filter((id, i) => 10 + i > due[id]);
          return late.length ? ng(`${late.length}件がしめきりにおくれる。しめきりが早いものはどれ？`) : ok('しめきりが早い順に届けた。野菜と本はどちらが先でも間に合う。');
        } },
    ],
    learn: '急ぐもの（命にかかわる・傷みやすい）から先に。しめきりが同じなら、どちらでもよい。',
    hints: ['いちばん急ぐ荷物は？', '1件目は10時、2件目は11時に着く。', '薬（10時まで）を1番に。次は魚。', '薬→魚→（野菜と本はどちらが先でも）。'],
  },
  {
    id: 'logi.e', mon: 'logi', kind: 'evo', title: '2台のトラックで分けて運ぼう',
    story: 'トラックA・Bはそれぞれ 10 箱まで。冷凍の荷物は冷凍車（A）でしか運べない。',
    steps: [
      { kind: 'sort', prompt: '荷物をトラックに分けよう', items: [{ id: 'ice', label: 'アイス 4箱', note: '冷凍' }, { id: 'fish', label: '魚 4箱', note: '冷凍' }, { id: 'rice', label: '米 5箱' }, { id: 'veg', label: '野菜 3箱' }, { id: 'water', label: '水 2箱' }], bins: [{ id: 'A', label: 'A（冷凍車）10箱' }, { id: 'B', label: 'B（ふつう）10箱' }],
        check: (m) => {
          const box: Record<string, number> = { ice: 4, fish: 4, rice: 5, veg: 3, water: 2 };
          if (Object.keys(m).length < 5) return ng('すべての荷物をどちらかにのせよう。');
          if (m.ice !== 'A' || m.fish !== 'A') return ng('冷凍の荷物がふつうのトラックにのっている。とけてしまう。');
          const load = (t: string) => Object.entries(m).filter(([, x]) => x === t).reduce((a, [k]) => a + box[k], 0);
          if (load('A') > 10 || load('B') > 10) return ng(`のせすぎ（A ${load('A')}箱・B ${load('B')}箱）。10箱まで。`);
          return ok(`A ${load('A')}箱・B ${load('B')}箱。条件（冷凍・量）を守って分けられた。`);
        } },
    ],
    learn: '運ぶ計画は「条件（温度・重さ）」を先に決め、そのあとで量をそろえる。',
    hints: ['冷凍の荷物はどのトラック？', 'アイスと魚でAは 8箱。のこり 2箱分。', '水 2箱をAに、米と野菜をBに……など。', '条件を守ってから、量の合計を 10 以下にする。'],
  },
  // ------------------------------------------------------------------ アクア：浄水・供給
  {
    id: 'aqua.r', mon: 'aqua', kind: 'recruit', title: 'どろ水をきれいにする順番',
    story: '洞窟の泉はどろでにごっている。飲み水にするには？（ゲームの中のお話。本物の川やわき水を、見た目だけで飲んではいけない）',
    steps: [
      { kind: 'order', prompt: 'きれいにする順番に並べよう', items: [{ id: 'filter', label: 'こす（砂や布）' }, { id: 'disinfect', label: '消毒する' }, { id: 'settle', label: 'しずめる（どろを底に）' }],
        check: (o) => (o.join('>') === 'settle>filter>disinfect' ? ok('大きなどろ→細かいごみ→目に見えない菌、の順。') : o[0] === 'filter' ? ng('先にこすと、大きなどろで布がすぐつまってしまう。') : ng('消毒は、にごりが残っているとききにくい。')) },
      { kind: 'pick', prompt: 'こしたあと、水がすきとおった。これで飲めると言える？', min: 1, max: 1, options: [{ id: 'yes', label: 'すきとおったから、飲める' }, { id: 'test', label: 'まだ分からない。水質検査で確かめる' }],
        check: (ids) => (ids[0] === 'test' ? ok('すきとおっていても、目に見えない菌や物質が残ることがある。飲めるかどうかは検査で決める。') : ng('見た目だけで決めていいかな？ 目に見えないものは？')) },
      { kind: 'sort', prompt: '3つの水を、使い道に分けよう（この世界の検査結果つき）', items: [{ id: 'spring', label: 'わき水', note: '水質検査ずみ：飲み水の基準に合う' }, { id: 'rain', label: '雨水', note: '検査：少しごみ。飲み水の基準には合わない' }, { id: 'river', label: '川の水', note: '検査：どろ・菌が多い' }], bins: [{ id: 'drink', label: '検査ずみ→飲み水に使える' }, { id: 'field', label: '畑やそうじなら使える' }, { id: 'clean', label: '浄水と検査をしてから使う' }],
        check: (m) => (m.spring === 'drink' && m.river === 'clean' && (m.rain === 'field' || m.rain === 'clean') ? ok('水は「量」だけでなく「質」で使い道が決まる。質は、見た目ではなく検査で確かめる。') : ng('検査結果と、使い道をもう一度くらべよう。')) },
    ],
    learn: '浄水は「しずめる→こす→消毒」。すきとおって見えても飲めるとは限らない。飲み水かどうかは水質検査で確かめる（ゲームの中の設定）。',
    hints: ['どろ水をしばらく置くとどうなる？', '大きいごみから先に取る。見た目と「検査」はちがう。', 'しずめる→こす→消毒。そのあと検査。', '検査ずみのわき水は飲み水に、川の水は浄水と検査のあとで。'],
  },
  {
    id: 'aqua.e', mon: 'aqua', kind: 'evo', title: '3つの地区に水を分けよう',
    story: 'きれいな水は 60。北地区は管がもれて半分になる。どう分ける？',
    table: { head: ['地区', '必要な水', 'とちゅうのもれ'], rows: [['北', 10, '半分もれる'], ['中', 20, 'なし'], ['南', 15, 'なし']] },
    steps: [
      { kind: 'allocate', prompt: '水 60 を送ろう（5 ずつ）。どの地区も必要な量が届けば成功。', targets: [{ id: 'n', label: '北（届くのは半分）' }, { id: 'c', label: '中' }, { id: 's', label: '南' }], total: 60, unit: '水', step: 5,
        check: (v) => {
          const got = { n: Math.floor((v.n ?? 0) / 2), c: v.c ?? 0, s: v.s ?? 0 };
          const need = { n: 10, c: 20, s: 15 };
          const short = (Object.keys(need) as (keyof typeof need)[]).filter((k) => got[k] < need[k]);
          if (short.length) return ng(`${short.map((k) => ({ n: '北', c: '中', s: '南' })[k]).join('・')}に足りない。もれる分も考えよう。`);
          return ok(`北には もれる分も多めに送った（${v.n ?? 0} 送って ${got.n} 届く）。半分がむだになるので、管を直すと、もっと楽になるね。`);
        } },
    ],
    learn: 'もれがあると、送る量をふやさないと届かない。修理は「水をふやす」のと同じくらい効果がある。',
    hints: ['北に 10 届けるには、いくつ送る？', '半分もれるので、2倍送る必要がある。', '北 20・中 20・南 15＝55。のこり 5 はどこへ？', '北 20 以上・中 20 以上・南 15 以上。もれがなければ、北は 10 で足りたのに……。'],
  },
  // ------------------------------------------------------------------ シード：品種選択
  {
    id: 'seed.r', mon: 'seed', kind: 'recruit', title: '土地に合うタネを選ぼう',
    story: 'グリーンランドは雨が少なく、夜は少し寒い。3つの品種から、植えるものを選ぼう（2つまで）。',
    steps: [
      { kind: 'pick', prompt: '条件に合う品種を2つ選ぼう', min: 2, max: 2, options: [{ id: 'dry', label: 'かわきに強いトマト', note: '水が少なくても育つ' }, { id: 'cold', label: '寒さに強いキャベツ', note: '夜が寒くても育つ' }, { id: 'wet', label: '水が大好きな米', note: '水がたくさん必要' }, { id: 'leaf', label: 'すぐ育つレタス', note: '水を毎日たっぷり・暑さに弱い' }],
        check: (ids) => (same(ids, ['dry', 'cold']) ? ok('土地の条件（少ない雨・寒い夜）に合う性質の品種を選べた。') : ids.includes('wet') || ids.includes('leaf') ? ng('雨が少ない土地で、水がたくさん必要な品種を育てるのは大変。「note」の性質を見くらべよう。') : ng('条件に合う品種を2つ選ぼう。')) },
    ],
    learn: '品種によって、かわき・寒さ・病気への強さがちがう。土地に合う品種を選ぶと、水や肥料のむだがへる。',
    hints: ['この土地で足りないものは？', '雨が少ない → 水が少なくても育つ品種。', '水が大好きな品種は向いていない。', 'かわきに強い・寒さに強い品種を選ぶ。'],
  },
  {
    id: 'seed.e', mon: 'seed', kind: 'evo', title: '病気に負けない植え方',
    story: '去年、同じ品種ばかり植えた畑で病気が広がり、全部かれてしまった。今年は3つ選ぶ。',
    steps: [
      { kind: 'pick', prompt: '3つ選ぼう（かわきに強いもの・病気に強いものを1つ以上、病気に弱いものは入れない、同じ作物は2つまで）', min: 3, max: 3, options: [{ id: 't1', label: 'トマトA（かわきに強い）' }, { id: 't2', label: 'トマトB（病気に強い）' }, { id: 't3', label: 'トマトC（よく実る）' }, { id: 'p1', label: 'イモ（かわきに強い）' }, { id: 'b1', label: 'マメ（土を元気にする）' }, { id: 'c1', label: 'キュウリ（病気に弱い）' }],
        check: (ids) => {
          const tomato = ids.filter((x) => x.startsWith('t')).length;
          if (tomato > 2) return ng('トマトばかり。同じ作物は同じ病気にかかりやすい。');
          if (ids.includes('c1')) return ng('去年は病気が広がった。病気に弱い品種を入れると、また広がる心配がある。');
          if (!ids.includes('t2')) return ng('病気に強い品種が入っていない。');
          if (!ids.some((x) => x === 't1' || x === 'p1')) return ng('かわきに強い品種が入っていない。雨が少ない年にそなえよう。');
          return ok('ちがう作物・ちがう性質を組み合わせた。1つが病気になっても、全部はだめにならない。');
        } },
    ],
    learn: 'いろいろな品種を組み合わせる（多様性）と、病気や天気の失敗が広がりにくい。',
    hints: ['去年はなぜ全部かれた？', '同じ作物ばかりだと、同じ病気が広がる。', '病気に強いトマトBは必ず。かわきに強いもの（トマトA・イモ）を1つ以上。', 'トマトB・イモ・マメ、トマトB・トマトA・マメ など、いくつも組み合わせがある。'],
  },
  // ------------------------------------------------------------------ ドロ：調査・観測
  {
    id: 'dro.r', mon: 'dro', kind: 'recruit', title: '空から水路のもれを見つけよう',
    story: '水路のどこかで水がもれている。電池は2回分。どこを空から見る？（もれた場所より下流は、作物が元気がない）',
    steps: [
      { kind: 'pick', prompt: '観測する場所を2つ選ぼう（上流 A → 下流 F）', min: 2, max: 2, options: ['A', 'B', 'C', 'D', 'E', 'F'].map((x) => ({ id: x, label: `地点${x}` })),
        reveal: (ids) => ids.map((x) => `地点${x}：${'ABC'.includes(x) ? '作物は元気' : '作物に元気がない'}`).join('／'),
        check: (ids) => (ids.length === 2 ? ok(`観測結果：${ids.map((x) => `${x}は${'ABC'.includes(x) ? '元気' : '元気がない'}`).join('、')}`) : ng('2つ選ぼう。')) },
      { kind: 'pick', prompt: '観測結果から、もれている場所はどこからどこの間？', min: 1, max: 1, options: [{ id: 'AB', label: 'AとBの間' }, { id: 'BC', label: 'BとCの間' }, { id: 'CD', label: 'CとDの間' }, { id: 'DE', label: 'DとEの間' }, { id: 'EF', label: 'EとFの間' }],
        check: (ids) => (ids[0] === 'CD' ? ok('Cまで元気、Dから元気がない → CとDの間でもれている。') : ng('元気な地点と、元気がない地点の「さかい目」はどこ？ 観測が足りなければ、もう一度場所を選び直してもいい。')) },
    ],
    learn: '観測は「どこを見れば答えに近づくか」を考えて選ぶ。元気／元気がないの、さかい目をさがす。',
    hints: ['全部は見られない。どこを見ると、もれの場所をしぼれる？', '真ん中あたり（CとD）を見ると、上流側か下流側かがわかる。', 'Cが元気・Dが元気がない、ならその間。', '観測結果のさかい目が、もれている場所。'],
  },
  {
    id: 'dro.e', mon: 'dro', kind: 'evo', title: 'バッテリー内で見回るルート',
    story: '水道管の3つのチェック地点（タンク・橋・病院）を見回りたい。電池は 10。',
    table: { head: ['区間', '電池'], rows: [['基地→タンク', 3], ['基地→橋', 4], ['タンク→橋', 2], ['橋→病院', 3], ['タンク→病院', 5], ['病院→基地', 2]] },
    steps: [
      { kind: 'order', prompt: '基地を出て、3地点を回って基地にもどる順番（電池 10 以内）', items: [{ id: 'tank', label: 'タンク' }, { id: 'bridge', label: '橋' }, { id: 'hosp', label: '病院' }],
        check: (o) => {
          const d: Record<string, number> = { 'base-tank': 3, 'base-bridge': 4, 'tank-bridge': 2, 'bridge-hosp': 3, 'tank-hosp': 5, 'hosp-base': 2, 'base-hosp': 2 };
          const key = (a: string, b: string) => d[`${a}-${b}`] ?? d[`${b}-${a}`] ?? 99;
          const path = ['base', ...o, 'base'];
          const used = path.slice(1).reduce((a, x, i) => a + key(path[i], x), 0);
          return used <= 10 ? ok(`電池 ${used} で回れた。近い地点をつなぐと、電池を節約できる。`) : ng(`電池が ${used} 必要で足りない。近い地点どうしをつなごう。`);
        } },
    ],
    learn: '見回りは「近い地点どうしをつなぐ」と短くなる。限られた電池（資源）で、必要な場所をすべて見る。',
    hints: ['基地からいちばん近い地点は？', '表の数字が小さい区間をつなごう。', '基地→タンク(3)→橋(2)→病院(3)→基地(2)＝10。', '逆まわりでも同じ 10。'],
  },
  // ------------------------------------------------------------------ フリズ：保存・食品ロス
  {
    id: 'friz.r', mon: 'friz', kind: 'recruit', title: '食べ物を正しく保存しよう',
    story: '食料庫が温かい！ 食べ物を、傷まない場所に分けよう。',
    steps: [
      { kind: 'sort', prompt: '保存する場所を決めよう', items: [{ id: 'ice', label: 'アイス' }, { id: 'milk', label: '牛乳' }, { id: 'fish', label: '生の魚' }, { id: 'rice', label: 'お米' }, { id: 'potato', label: 'イモ' }], bins: [{ id: 'freeze', label: '冷凍' }, { id: 'fridge', label: '冷蔵' }, { id: 'room', label: '常温' }],
        check: (m) => {
          const okMap: Record<string, string[]> = { ice: ['freeze'], milk: ['fridge'], fish: ['fridge', 'freeze'], rice: ['room'], potato: ['room'] };
          const bad = Object.keys(okMap).filter((k) => !okMap[k].includes(m[k]));
          return bad.length ? ng(`${bad.length}つが合っていない。とけるもの・傷みやすいもの・かわいたものを考えよう。`) : ok('食べ物によって合う温度がちがう。冷やしすぎも電気のむだになる。');
        } },
    ],
    learn: '冷凍・冷蔵・常温を使い分けると、食べ物が長もちし、電気のむだもへる。',
    hints: ['とけてしまうものは？', 'アイスは冷凍、牛乳は冷蔵。', 'お米やイモは、冷やさなくても長もちする。', '生の魚は冷蔵（長くおくなら冷凍）。'],
  },
  {
    id: 'friz.e', mon: 'friz', kind: 'evo', title: '売れ残りを捨てない計画',
    story: '閉店前の市場。残った食べ物をどうする？ まず「安全に食べられるか」を確かめる。安全なものだけ、むだにしない行き先を考える。',
    steps: [
      { kind: 'sort', prompt: '行き先を決めよう。安全でないもの（期限切れ・においがおかしい）は、値引き・冷凍・寄付をしない', items: [{ id: 'milk', label: '牛乳', note: '期限が きのうで切れた・においがおかしい' }, { id: 'bread', label: '今日焼いたパン', note: 'あしたまで' }, { id: 'tomato', label: '形の悪いトマト', note: '味はふつう' }, { id: 'fish', label: '生の魚', note: '今日中・冷蔵してあった' }, { id: 'can', label: '缶づめ', note: '1年もつ' }], bins: [{ id: 'dispose', label: '安全でないので処分（食べない）' }, { id: 'discount', label: '値引きして今日売る' }, { id: 'process', label: 'ジャムやソースに加工' }, { id: 'freeze', label: '冷凍する' }, { id: 'bank', label: 'フードバンクへ' }],
        check: (m) => {
          if (m.milk !== 'dispose') return ng('期限が切れて、においがおかしい牛乳。値引きや寄付をしてもいいかな？ 先に安全を考えよう。');
          const okMap: Record<string, string[]> = { bread: ['discount', 'bank', 'freeze'], tomato: ['process', 'discount', 'bank'], fish: ['freeze', 'discount'], can: ['bank', 'discount'] };
          if (Object.keys(okMap).some((k) => m[k] === 'dispose')) return ng('安全に食べられるものまで処分にしていないかな？ もつ期間を見よう。');
          const bad = Object.keys(okMap).filter((k) => !okMap[k].includes(m[k]));
          return bad.length ? ng(`${bad.length}つは、その方法だと傷む心配や、むだがある。「いつまでもつか」を見よう。`) : ok('まず安全を確かめ、安全なものは性質に合わせて むだにしない行き先を選べた。答えは1つではない。');
        } },
    ],
    learn: '食品ロスをへらす前に、まず安全。安全なものは「値引き・加工・冷凍・寄付」でむだをへらす。安全でないものは食べない。',
    hints: ['期限やにおいがおかしいものは？', '安全でないものは、値引きや寄付にしない。', '生の魚は今日売るか、冷凍。形の悪いトマトは味はふつう。', 'パンは値引きかフードバンク、缶づめは寄付にも向いている。'],
  },
  // ------------------------------------------------------------------ ギア：修理・原因分析
  {
    id: 'gear.r', mon: 'gear', kind: 'recruit', title: '止まった機械の原因をさぐろう',
    story: '工場のベルトコンベアが、ときどき止まる。「キーキー」と音がする。ベルトを手でおすと、ぐらぐらしている。',
    steps: [
      { kind: 'pick', prompt: '観察した事実はどれ？（2つ）', min: 2, max: 2, options: [{ id: 'noise', label: 'キーキー音がする' }, { id: 'loose', label: 'ベルトがゆるい' }, { id: 'old', label: '古い機械だからこわれた' }, { id: 'bad', label: 'だれかがこわした' }],
        check: (ids) => (same(ids, ['noise', 'loose']) ? ok('見たこと・聞いたこと（事実）と、想像（意見）を分けられた。') : ng('自分で見たり聞いたりしたことはどれ？ 想像はふくめないで。')) },
      { kind: 'pick', prompt: '事実から考えられる原因は？', min: 1, max: 1, options: [{ id: 'belt', label: 'ベルトがゆるんで、すべっている' }, { id: 'power', label: '電気が来ていない' }, { id: 'heavy', label: '荷物が軽すぎる' }],
        check: (ids) => (ids[0] === 'belt' ? ok('ゆるいベルトがすべると、キーキー音がして止まる。事実2つと合う。') : ng('「ときどき止まる」「音がする」「ゆるい」の3つと合う原因は？ 電気が来ていなければ、ずっと止まるはず。')) },
    ],
    learn: '修理は「事実を集める→事実に合う原因を考える」。想像だけで決めない。',
    hints: ['見た・聞いたことはどれ？', '「古いから」は想像。', 'ゆるい・音がする・ときどき止まる。', 'ベルトのゆるみ（すべり）が原因。'],
  },
  {
    id: 'gear.e', mon: 'gear', kind: 'evo', title: '修理の優先順位',
    story: '部品は2つ分しかない。こわれた機械は4つ。どれを先に直す？',
    table: { head: ['機械', 'こまる人', '直さないと'], rows: [['病院の発電機', '患者', '停電したとき命にかかわる'], ['学校のチャイム', '生徒', '時間がわかりにくい'], ['浄水場のポンプ', '村の全員', '飲み水が届かない'], ['役場のエアコン', '職員', '少し暑い']] },
    steps: [
      { kind: 'pick', prompt: '先に直す2つを選ぼう', min: 2, max: 2, options: [{ id: 'gen', label: '病院の発電機' }, { id: 'bell', label: '学校のチャイム' }, { id: 'pump', label: '浄水場のポンプ' }, { id: 'ac', label: '役場のエアコン' }],
        check: (ids) => (same(ids, ['gen', 'pump']) ? ok('命や生活に大きくかかわるものを先に。チャイムは手でかねを鳴らす代わりの方法もある。') : ng('「直さないとどうなるか」の重さをくらべよう。')) },
    ],
    learn: '直す順番は「直さないと、だれが、どれくらい困るか」で決める。',
    hints: ['いちばん困る人が多いのは？', '命にかかわるもの、生活に欠かせないもの。', 'チャイムは代わりの方法がある。', '発電機とポンプ。'],
  },
  // ------------------------------------------------------------------ コイン：資金管理・貯金・投資
  {
    id: 'coin.r', mon: 'coin', kind: 'recruit', title: '予算の使い道を決めよう',
    story: '広場の道具係のおこづかいは 100ミラ。必要なものを先に、残りを貯金と楽しみに。',
    steps: [
      { kind: 'allocate', prompt: '100ミラを分けよう（10 ずつ）。必要なもの（えんぴつ・ノート）に 40、貯金は 20 以上。', targets: [{ id: 'need', label: '必要なもの（40 かかる）' }, { id: 'save', label: '貯金' }, { id: 'fun', label: '楽しみ（おかし・本）' }], total: 100, unit: 'ミラ', step: 10,
        check: (v) => {
          if ((v.need ?? 0) < 40) return ng('必要なもの（40）が買えない。先に必要なものを確保しよう。');
          if ((v.save ?? 0) < 20) return ng('貯金が 20 より少ない。急に必要になったときにこまる。');
          return ok(`必要 ${v.need}・貯金 ${v.save}・楽しみ ${v.fun ?? 0}。順番を決めると、使いすぎない。`);
        } },
    ],
    learn: 'お金は「必要なもの→貯金→楽しみ」の順に考えると、あとでこまらない。',
    hints: ['まず確保するのは？', '必要なもの 40。', '貯金 20 以上。', '必要 40・貯金 30・楽しみ 30 など。'],
  },
  {
    id: 'coin.e', mon: 'coin', kind: 'evo', title: '目的に合うお金の計画',
    story: '3か月後に、村の みんなで使う 60ミラの道具を買いたい。今 50ミラある。どの計画にする？',
    table: { head: ['計画', '3か月後', '注意'], rows: [['貯金する', '50＋毎月10＝80', '確実にふえる'], ['事業に投資', '40〜75（わからない）', 'へることもある'], ['今すぐ使う', '0', '道具が買えない']] },
    steps: [
      { kind: 'pick', prompt: '目的（3か月後に確実に 60）に合う計画は？', min: 1, max: 1, options: [{ id: 'save', label: '貯金する' }, { id: 'invest', label: '事業に投資する' }, { id: 'spend', label: '今すぐ使う' }],
        check: (ids) => (ids[0] === 'save' ? ok('期限が近く、確実に必要なお金は貯金が向いている。投資は、へってもこまらないお金で、長い目で考える。') : ng('「3か月後に確実に 60」という目的と、それぞれの「注意」をくらべよう。')) },
      { kind: 'pick', prompt: 'その理由として大事なのは？（2つ）', min: 2, max: 2, options: [{ id: 'sure', label: '期限までに確実に必要だから' }, { id: 'risk', label: '投資はへることもあるから' }, { id: 'rich', label: '投資はいつも もうかるから' }, { id: 'fun', label: '使うと楽しいから' }],
        check: (ids) => (same(ids, ['sure', 'risk']) ? ok('目的と期限・リスクから理由を説明できた。') : ng('表の「注意」の列を見て、事実に合う理由を選ぼう。')) },
    ],
    learn: '貯金・投資・使うは、目的と期限で選ぶ。投資はふえることも、へることもある。',
    hints: ['3か月後にいくら必要？', '投資は 40 になることもある。', '確実さが大事なら？', '貯金。理由は「期限・確実さ」と「投資のリスク」。'],
  },
  // ------------------------------------------------------------------ キュア：医療資源
  {
    id: 'cure.r', mon: 'cure', kind: 'recruit', title: '支援物資を必要なところへ',
    story: 'にごった水でおなかをこわした人がいる。お医者さんが「1人に1セット（飲み水・衛生用品・食べやすい食べ物）」と決めた。セットは 10。薬の量や飲み方は、医療者が決める。',
    table: { head: ['家', '具合の悪い人', 'ようす'], rows: [['川ぞいの家', 4, '重い'], ['丘の家', 2, '軽い'], ['井戸の家', 3, 'ふつう']] },
    steps: [
      { kind: 'allocate', prompt: '支援セット 10 を分けよう。お医者さんの指示は「1人に1セット」。のこりは どうする？', targets: [{ id: 'river', label: '川ぞい（4人）' }, { id: 'hill', label: '丘（2人）' }, { id: 'well', label: '井戸（3人）' }, { id: 'spare', label: '予備（病院にあずける）' }], total: 10, unit: 'セット', step: 1,
        check: (v) => {
          if ((v.river ?? 0) < 4 || (v.hill ?? 0) < 2 || (v.well ?? 0) < 3) return ng('1人1セットに足りない家がある。まず全員に届けよう。');
          if ((v.spare ?? 0) < 1) return ng('全員に届いた。のこった1セットは、勝手に多く配るより、新しく具合が悪くなる人のために病院へあずけておくと安心。');
          return ok('全員に指示どおり届き、予備も病院にある。だれにどれだけ必要かは、医療者が決める。');
        } },
    ],
    learn: '支援は、医療者が決めた必要な物を、必要な人に公平に届ける。薬の量や飲み方は医療者が決める。',
    hints: ['具合の悪い人は全部で何人？', '4＋2＋3＝9人。セットは10。', 'まず全員に1セット。', 'のこりは予備として病院へ。多く配るかどうかは医療者が決める。'],
  },
  {
    id: 'cure.e', mon: 'cure', kind: 'evo', title: '停電の夜、病院の電気をどう使う？',
    story: '嵐で停電。病院の予備電源は 30。どの機械を動かす？',
    table: { head: ['機械', '電気', 'ないと'], rows: [['人工呼吸器', 12, '命にかかわる'], ['薬の冷蔵庫', 8, '薬がだめになる'], ['手術室の明かり', 10, '緊急の手術ができない'], ['待合室のテレビ', 5, 'たいくつ'], ['事務室のパソコン', 6, '書類がおくれる']] },
    steps: [
      { kind: 'pick', prompt: '電気 30 以内で動かすものを選ぼう', min: 1, max: 5, options: [{ id: 'vent', label: '人工呼吸器（12）' }, { id: 'fridge', label: '薬の冷蔵庫（8）' }, { id: 'or', label: '手術室の明かり（10）' }, { id: 'tv', label: '待合室のテレビ（5）' }, { id: 'pc', label: '事務室のパソコン（6）' }],
        check: (ids) => {
          const w: Record<string, number> = { vent: 12, fridge: 8, or: 10, tv: 5, pc: 6 };
          const sum = ids.reduce((a, x) => a + w[x], 0);
          if (sum > 30) return ng(`${sum} 使っている。30 をこえる。`);
          if (!ids.includes('vent')) return ng('命にかかわる機械が止まっている。');
          if (!ids.includes('fridge') || !ids.includes('or')) return ng('まだ大事な機械が止まっている。テレビやパソコンより先に動かすものは？');
          return ok('命・薬・緊急手術を守れた（12＋8＋10＝30）。だれかを優先すると、ほかが止まることも説明できる。');
        } },
    ],
    learn: '限られた電気は「命にかかわる順」に。その分、止まるものがあることも説明する。',
    hints: ['止まると命にかかわるのは？', '人工呼吸器 12 は必ず。', 'のこり 18 で、薬と手術室。', '呼吸器・冷蔵庫・手術室で 30。'],
  },
  // ------------------------------------------------------------------ リンク：通信・情報共有
  {
    id: 'link.r', mon: 'link', kind: 'recruit', title: '電波を届けるアンテナの場所',
    story: '4つの家に電波を届けたい。アンテナ（中継）は2つ。1つのアンテナは、となりの家までしか届かない。',
    table: { head: ['場所', 'となりの家'], rows: [['丘の上', '北の家・東の家'], ['川べり', '南の家'], ['広場', '西の家・南の家'], ['森の中', '北の家']] },
    steps: [
      { kind: 'pick', prompt: 'アンテナを置く場所を2つ選ぼう（4つの家すべてに届けば成功）', min: 2, max: 2, options: [{ id: 'hill', label: '丘の上' }, { id: 'river', label: '川べり' }, { id: 'square', label: '広場' }, { id: 'forest', label: '森の中' }],
        check: (ids) => {
          const cover: Record<string, string[]> = { hill: ['北', '東'], river: ['南'], square: ['西', '南'], forest: ['北'] };
          const got = new Set(ids.flatMap((x) => cover[x]));
          const miss = ['北', '東', '南', '西'].filter((x) => !got.has(x));
          return miss.length ? ng(`${miss.join('・')}の家に届かない。表で、それぞれの場所が届く家を見よう。`) : ok('丘の上と広場で4つの家すべてに届いた。重ならない場所を選ぶのがコツ。');
        } },
    ],
    learn: '通信は「どこまで届くか」を考えて中継をおく。重なりをへらすと、少ない数で広くつなげる。',
    hints: ['1つで2軒に届く場所は？', '丘の上（北・東）と広場（西・南）。', '重なりがないか見よう。', '丘の上＋広場。'],
  },
  {
    id: 'link.e', mon: 'link', kind: 'evo', title: 'だれに、どの情報を、いつ届ける？',
    story: 'あしたは強い風の予報。お知らせを、必要な人に届けよう。',
    steps: [
      { kind: 'sort', prompt: 'お知らせを、いちばん必要な相手に届けよう', items: [{ id: 'wind', label: '強い風で停電するかも' }, { id: 'water', label: '水を少しためておいて' }, { id: 'farm', label: 'ビニールハウスを固定して' }, { id: 'school', label: '明日は休校' }], bins: [{ id: 'hospital', label: '病院' }, { id: 'homes', label: '家庭' }, { id: 'farmers', label: '農家' }, { id: 'kids', label: '子どもと家族' }],
        check: (m) => {
          const okMap: Record<string, string[]> = { wind: ['hospital', 'homes'], water: ['homes', 'hospital'], farm: ['farmers'], school: ['kids', 'homes'] };
          const bad = Object.keys(okMap).filter((k) => !okMap[k].includes(m[k]));
          return bad.length ? ng(`${bad.length}つは、その相手にはあまり役に立たない。だれが行動を変える必要がある？`) : ok('相手ごとに必要な情報を届けた。情報は「だれが、それで何をするか」を考えて送る。');
        } },
      { kind: 'order', prompt: 'どの順に送る？（いちばん準備に時間がかかる相手から）', items: [{ id: 'hospital', label: '病院（予備電源の準備）' }, { id: 'farmers', label: '農家（ハウスの固定）' }, { id: 'kids', label: '子どもと家族（休校）' }],
        check: (o) => (o[2] === 'kids' ? ok('準備に時間がかかる相手から先に。休校のお知らせは最後でも間に合う。') : ng('休校のお知らせは、準備に時間がかかる？')) },
    ],
    learn: '情報共有は「だれに・何を・いつ」。行動を変える必要がある人に、先に届ける。',
    hints: ['ハウスを固定するのはだれ？', '停電の準備がいちばん大事なのは？', '病院と農家は準備に時間がかかる。', '病院・農家が先、休校はあと。'],
  },
];
export const MISSION_MAP: Record<string, Mission> = Object.fromEntries(MISSIONS.map((m) => [m.id, m]));
export const missionFor = (mon: string, kind: 'recruit' | 'evo') => MISSION_MAP[`${mon}.${kind === 'recruit' ? 'r' : 'e'}`];

export type Answer = Record<string, number> | string[] | Record<string, string>;
export function checkStep(step: Step, a: Answer): Check {
  switch (step.kind) {
    case 'allocate': {
      const v = a as Record<string, number>;
      const sum = Object.values(v).reduce((x, y) => x + (y || 0), 0);
      if (sum > step.total) return { ok: false, msg: `合計が ${step.total} をこえている（今 ${sum}）。` };
      return step.check(v);
    }
    case 'order': return step.check(a as string[]);
    case 'sort': return step.check(a as Record<string, string>);
    case 'pick': {
      const ids = a as string[];
      if (ids.length < step.min || ids.length > step.max) return { ok: false, msg: step.min === step.max ? `${step.min}つ選ぼう。` : `${step.min}〜${step.max}つ選ぼう。` };
      return step.check(ids);
    }
  }
}

/** A random answer for a step (used by the anti-guessing unit test). */
export function randomAnswer(step: Step, rnd: () => number): Answer {
  const shuffle = <T,>(xs: T[]) => xs.map((x) => [rnd(), x] as const).sort((p, q) => p[0] - q[0]).map((p) => p[1]);
  switch (step.kind) {
    case 'allocate': {
      const v: Record<string, number> = {};
      let left = step.total;
      for (const t of shuffle(step.targets)) { const n = Math.floor(rnd() * (left / step.step + 1)) * step.step; v[t.id] = n; left -= n; }
      return v;
    }
    case 'order': return shuffle(step.items.map((i) => i.id));
    case 'sort': return Object.fromEntries(step.items.map((i) => [i.id, step.bins[Math.floor(rnd() * step.bins.length)].id]));
    case 'pick': { const n = step.min + Math.floor(rnd() * (step.max - step.min + 1)); return shuffle(step.options.map((o) => o.id)).slice(0, n); }
  }
}
