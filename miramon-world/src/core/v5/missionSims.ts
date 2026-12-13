// v5.1: every specialty mission ends with a small simulation the child operates (knobs → run → result bars).
// After it works, ONE condition changes (a dry year, a broken freezer, a muddier river …) and the same setting no longer
// works — the child adjusts it (transfer). Pure functions; unit-tested that (a) both conditions have a solution, (b) at
// least one first-condition solution fails the changed condition, (c) random settings rarely pass.
export interface Knob { id: string; label: string; min: number; max: number; step: number; unit: string; init: number }
export interface SimBar { label: string; v: number; max: number; goal?: number; bad?: boolean }
export interface SimOut { bars: SimBar[]; ok: boolean; note: string }
export interface SimCond { id: string; label: string; text: string }
export interface MissionSim { intro: string; knobs: Knob[]; conds: [SimCond, SimCond]; run: (v: Record<string, number>, cond: string) => SimOut }

const K = (id: string, label: string, min: number, max: number, step: number, unit: string, init = min): Knob => ({ id, label, min, max, step, unit, init });
const C = (id: string, label: string, text: string): SimCond => ({ id, label, text });
const out = (ok: boolean, bars: SimBar[], good: string, bad: string): SimOut => ({ ok, bars, note: ok ? good : bad });

export const MISSION_SIMS: Record<string, MissionSim> = {
  'tech.r': {
    intro: '知らせ（アラーム）が鳴る「土の水分」の数値を決めよう。異常の日だけ鳴るのがよい。',
    knobs: [K('th', 'この数より下がったら知らせる', 0, 50, 1, '', 45)],
    conds: [C('loam', 'いつもの畑', '水分はふだん 30〜38'), C('sand', '砂の多い畑に引っこし', '水がしみこみやすく、ふだんでも 25 前後')],
    run: (v, c) => {
      const d = c === 'loam' ? [33, 36, 31, 12, 38, 34] : [25, 27, 24, 26, 9, 30];
      const bad = c === 'loam' ? 3 : 4;
      const al = d.map((x) => x < v.th);
      const ok = al.every((a, i) => a === (i === bad));
      return out(ok, d.map((x, i) => ({ label: `${i + 1}日`, v: x, max: 50, goal: v.th, bad: al[i] })), '異常の日だけに知らせが出た。', al[bad] ? 'ふつうの日にも知らせが出る。多すぎる知らせは、見なくなってしまう。' : '異常の日を見のがした。');
    },
  },
  'tech.e': {
    intro: '冷蔵室の温度が何度になったら知らせるか決めよう。傷みが出る前（温度が上がりはじめた時）に気づきたい。',
    knobs: [K('th', 'この温度以上で知らせる', 0, 20, 1, '℃', 4)],
    conds: [C('spring', '春の倉庫', 'ふだん 5℃'), C('summer', '夏の倉庫', 'ドアの開け閉めが多く、ふだん 9℃')],
    run: (v, c) => {
      const t = c === 'spring' ? [5, 5, 12, 18, 19, 6] : [9, 9, 14, 18, 19, 9];
      const first = t.findIndex((x) => x >= v.th);
      const ok = first === 2;
      return out(ok, t.map((x, i) => ({ label: `${6 + i * 2}時`, v: x, max: 20, goal: v.th, bad: x >= v.th })), '温度が上がりはじめた 10時に気づけた。', first >= 0 && first < 2 ? 'ふだんの温度でも知らせが鳴ってしまう。' : '気づくのがおそく、傷みがふえてしまう。');
    },
  },
  'agri.r': {
    intro: '10区画の畑に、お米（水 8・収穫 10）とジャガイモ（水 3・収穫 6）をどう分けて植える？ 水には限りがある。',
    knobs: [K('rice', 'お米の区画（のこりはジャガイモ）', 0, 10, 1, '区画', 0)],
    conds: [C('normal', 'ふだんの年', '水 60・収穫の目標 70'), C('dry', '雨の少ない年', '水 45・収穫の目標 66')],
    run: (v, c) => {
      const [w, g] = c === 'normal' ? [60, 70] : [45, 66];
      const water = 8 * v.rice + 3 * (10 - v.rice); const crop = 10 * v.rice + 6 * (10 - v.rice);
      const ok = water <= w && crop >= g;
      return out(ok, [{ label: '使う水', v: water, max: 90, goal: w, bad: water > w }, { label: '収穫', v: crop, max: 100, goal: g, bad: crop < g }], '水の中で、目標の収穫に届いた。', water > w ? '水が足りなくなる。水を多く使う作物がおおすぎる。' : '収穫が目標に届かない。');
    },
  },
  'agri.e': {
    intro: '限られた水を、トマト畑（水1で2とれる・20まで）とトウモロコシ畑（水1で1.5とれる・30まで）に分けよう。',
    knobs: [K('a', 'トマト畑への水', 0, 50, 5, '', 0), K('b', 'トウモロコシ畑への水', 0, 50, 5, '', 0)],
    conds: [C('normal', 'ふだんの夏', '水 50・目標 70'), C('dry', '日照りの夏', '水 35・目標 52')],
    run: (v, c) => {
      const [w, g] = c === 'normal' ? [50, 70] : [35, 52];
      const crop = 2 * Math.min(v.a, 20) + 1.5 * Math.min(v.b, 30); const use = v.a + v.b;
      const ok = use <= w && crop >= g;
      return out(ok, [{ label: '使う水', v: use, max: 100, goal: w, bad: use > w }, { label: '収穫', v: crop, max: 100, goal: g, bad: crop < g }], '水を効きやすい所に回して、目標に届いた。', use > w ? '水が足りない。' : '収穫が足りない。たくさん水をあげても、それ以上はとれない畑もある。');
    },
  },
  'ener.r': {
    intro: '昼にあまる電気を電池にためて、夜に使おう。ためた電気は1割へる。',
    knobs: [K('c', '昼にためる量', 0, 40, 5, '', 0)],
    conds: [C('sunny', '晴れの日', '昼のあまり 30・夜の不足 20'), C('cloudy', 'くもりの日', '昼のあまり 20・夜の不足 15')],
    run: (v, c) => {
      const [sp, need] = c === 'sunny' ? [30, 20] : [20, 15];
      const got = Math.floor(Math.min(v.c, sp) * 0.9); const ok = v.c <= sp && got >= need;
      return out(ok, [{ label: '昼のあまり', v: sp, max: 40 }, { label: 'ためた量', v: v.c, max: 40, goal: sp, bad: v.c > sp }, { label: '夜に使える', v: got, max: 40, goal: need, bad: got < need }], '夜の不足を電池でおぎなえた。', v.c > sp ? 'あまっていない電気はためられない（昼が足りなくなる）。' : '夜に足りない。ためると1割へることも考えよう。');
    },
  },
  'ener.e': {
    intro: '予報を見て、太陽光パネルと風車をあわせて4台まで置こう。必要な電気は 30。',
    knobs: [K('s', '太陽光パネル', 0, 4, 1, '台', 0), K('w', '風車', 0, 4, 1, '台', 0)],
    conds: [C('sunny', '晴れ・風弱い', 'パネル1台 10・風車1台 4'), C('windy', 'くもり・風強い', 'パネル1台 3・風車1台 9')],
    run: (v, c) => {
      const [ps, pw] = c === 'sunny' ? [10, 4] : [3, 9];
      const gen = v.s * ps + v.w * pw; const n = v.s + v.w; const ok = n <= 4 && gen >= 30;
      return out(ok, [{ label: '台数', v: n, max: 8, goal: 4, bad: n > 4 }, { label: 'つくる電気', v: gen, max: 40, goal: 30, bad: gen < 30 }], '天気に合った組み合わせで 30 に届いた。', n > 4 ? '置けるのは4台まで。' : '電気が足りない。この天気で強いのはどっち？');
    },
  },
  'logi.r': {
    intro: 'トラック1台（10箱まで）で、病院・学校・お店に荷物を分けよう。命にかかわる所から。',
    knobs: [K('h', '病院', 0, 10, 1, '箱', 0), K('s', '学校', 0, 10, 1, '箱', 0), K('m', 'お店', 0, 10, 1, '箱', 0)],
    conds: [C('normal', 'ふだんの日', '病院 4・学校 3 が必要'), C('flu', 'かぜがはやった日', '病院 6・学校 3 が必要')],
    run: (v, c) => {
      const nh = c === 'normal' ? 4 : 6; const tot = v.h + v.s + v.m; const ok = tot <= 10 && v.h >= nh && v.s >= 3;
      return out(ok, [{ label: '積んだ箱', v: tot, max: 14, goal: 10, bad: tot > 10 }, { label: '病院', v: v.h, max: 10, goal: nh, bad: v.h < nh }, { label: '学校', v: v.s, max: 10, goal: 3, bad: v.s < 3 }, { label: 'お店', v: v.m, max: 10 }], '必要な所に先に届いた。', tot > 10 ? 'トラックに積みきれない。' : '必要な所に足りていない。');
    },
  },
  'logi.e': {
    intro: 'トラックA（12箱）とB（8箱）で、北の町と南の町に分けて運ぼう。Bは南へだけ行ける。',
    knobs: [K('an', 'A→北の町', 0, 14, 1, '箱', 0), K('as', 'A→南の町', 0, 14, 1, '箱', 0), K('bs', 'B→南の町', 0, 10, 1, '箱', 0)],
    conds: [C('normal', 'ふだんの日', 'Aは12箱・北 10・南 9 が必要'), C('broken', 'Aの荷台が一部こわれた日', 'Aは10箱・北 8・南 10 が必要')],
    run: (v, c) => {
      const [ca, nn, ns] = c === 'normal' ? [12, 10, 9] : [10, 8, 10];
      const a = v.an + v.as; const s = v.as + v.bs; const ok = a <= ca && v.bs <= 8 && v.an >= nn && s >= ns;
      return out(ok, [{ label: 'Aの荷', v: a, max: 16, goal: ca, bad: a > ca }, { label: 'Bの荷', v: v.bs, max: 16, goal: 8, bad: v.bs > 8 }, { label: '北に届く', v: v.an, max: 14, goal: nn, bad: v.an < nn }, { label: '南に届く', v: s, max: 14, goal: ns, bad: s < ns }], '2台で分けて、両方の町に届いた。', a > ca || v.bs > 8 ? '積める量をこえている。' : 'どちらかの町に足りない。');
    },
  },
  'aqua.r': {
    intro: 'どろ水を、しずめる時間・こす回数・消毒の量で きれいにしよう。にごり 10 以下で、消毒は 2〜3（多すぎると飲みにくい）。',
    knobs: [K('t', 'しずめる時間', 0, 60, 30, '分', 0), K('f', 'こす回数', 0, 3, 1, '回', 0), K('d', '消毒の量', 0, 4, 1, '', 0)],
    conds: [C('normal', 'ふだんの川', 'にごり 100'), C('storm', '大雨のあとの川', 'にごり 200')],
    run: (v, c) => {
      const start = c === 'normal' ? 100 : 200;
      const turb = Math.round(start * (v.t >= 60 ? 0.2 : v.t >= 30 ? 0.3 : 1) / 2 ** v.f);
      const ok = turb <= 10 && v.d >= 2 && v.d <= 3;
      return out(ok, [{ label: 'にごり', v: turb, max: 100, goal: 10, bad: turb > 10 }, { label: '消毒', v: v.d, max: 4, goal: 2, bad: v.d < 2 || v.d > 3 }], 'にごりが取れ、消毒もちょうどよい（この世界の検査で基準に合う）。', turb > 10 ? 'にごりが残っている。にごったままだと消毒もききにくい。' : '消毒の量が合っていない。');
    },
  },
  'aqua.e': {
    intro: '浄水場の水を、家庭（20 必要）・学校（10）・畑（25）に分けよう。',
    knobs: [K('h', '家庭', 0, 40, 5, '', 0), K('s', '学校', 0, 40, 5, '', 0), K('f', '畑', 0, 40, 5, '', 0)],
    conds: [C('normal', 'ふだんの週', '水 55'), C('dry', '雨が降らない週', '水 45。畑は点滴かんがいで 15 あれば育つ')],
    run: (v, c) => {
      const [w, nf] = c === 'normal' ? [55, 25] : [45, 15]; const tot = v.h + v.s + v.f;
      const ok = tot <= w && v.h >= 20 && v.s >= 10 && v.f >= nf;
      return out(ok, [{ label: '送った水', v: tot, max: 80, goal: w, bad: tot > w }, { label: '家庭', v: v.h, max: 40, goal: 20, bad: v.h < 20 }, { label: '学校', v: v.s, max: 40, goal: 10, bad: v.s < 10 }, { label: '畑', v: v.f, max: 40, goal: nf, bad: v.f < nf }], 'どこも必要な分が届いた。', tot > w ? '水が足りない（送れる量をこえている）。' : '足りない所がある。');
    },
  },
  'seed.r': {
    intro: '8区画のうち、何区画に「たくさんとれる品種」を植える？（ぬれた土で 9、かわいた土で 1。のこりは丈夫な品種でどこでも 5）。ぬれた区画から先に植える。',
    knobs: [K('b', 'たくさんとれる品種', 0, 8, 1, '区画', 0)],
    conds: [C('normal', 'ふだんの土地', 'ぬれた区画 5・かわいた区画 3・目標 55'), C('shift', '川の流れが変わった土地', 'ぬれた区画 3・かわいた区画 5・目標 45')],
    run: (v, c) => {
      const [wet, g] = c === 'normal' ? [5, 55] : [3, 45];
      const crop = 9 * Math.min(v.b, wet) + 1 * Math.max(0, v.b - wet) + 5 * (8 - v.b); const ok = crop >= g;
      return out(ok, [{ label: '収穫', v: crop, max: 80, goal: g, bad: !ok }, { label: 'かわいた土の高収量品種', v: Math.max(0, v.b - wet), max: 8, bad: v.b > wet }], '土地に合う品種を選んで、目標に届いた。', v.b > wet ? 'かわいた土に、ぬれた土向きの品種を植えている。' : '収穫が足りない。');
    },
  },
  'seed.e': {
    intro: '10列のうち、何列を病気に強い品種（1列 7）にする？ ふつうの品種は1列 10 だが病気でへる。強い品種が3列以上あると、病気が広がりにくい。',
    knobs: [K('r', '病気に強い品種', 0, 10, 1, '列', 0)],
    conds: [C('normal', 'ふだんの年', '病気でふつうの品種が3割へる・目標 78'), C('outbreak', '病気がはやった年', '7割へる・目標 68')],
    run: (v, c) => {
      const base = c === 'normal' ? 0.3 : 0.7; const loss = v.r >= 3 ? base / 2 : base; const g = c === 'normal' ? 78 : 68;
      const crop = Math.round(7 * v.r + 10 * (10 - v.r) * (1 - loss)); const ok = crop >= g;
      return out(ok, [{ label: '収穫', v: crop, max: 100, goal: g, bad: !ok }, { label: '病気の広がり', v: Math.round(loss * 100), max: 100, bad: loss > 0.3 }], '強さと収穫量のバランスがとれた。', v.r < 3 ? '病気が広がってしまった。' : '強い品種が多すぎて、収穫が足りない（または少なすぎて病気に負けた）。');
    },
  },
  'dro.r': {
    intro: 'ドローンの高さと、往復する回数を決めて水路のもれをさがそう。高いと広く見えるが細かく見えない。バッテリーに限りがある。',
    knobs: [K('alt', '高さ', 10, 100, 10, 'm', 10), K('p', '往復の回数', 1, 3, 1, '回', 1)],
    conds: [C('calm', '風のない日', '細かく見えるのは 60m まで・バッテリー 150'), C('windy', '風の強い日', 'ゆれるので細かく見えるのは 50m まで・バッテリー 110')],
    run: (v, c) => {
      const [hi, bat] = c === 'calm' ? [60, 150] : [50, 110];
      const cover = v.alt * v.p; const ok = v.alt <= hi && cover >= 100 && cover <= bat;
      return out(ok, [{ label: '見回れた広さ', v: Math.min(100, cover), max: 100, goal: 100, bad: cover < 100 }, { label: '使うバッテリー', v: cover, max: 160, goal: bat, bad: cover > bat }, { label: '高さ', v: v.alt, max: 100, goal: hi, bad: v.alt > hi }], 'もれの場所を3つとも見つけた。', v.alt > hi ? '高すぎて、もれが見えない。' : cover > bat ? 'バッテリーがもたない。' : '見回れていない場所が残った。');
    },
  },
  'dro.e': {
    intro: '近くの見回り地点（1か所 10）と遠くの水道管（1か所 25）を、バッテリー 100 の中で回ろう。',
    knobs: [K('n', '近くの地点', 0, 8, 1, 'か所', 0), K('f', '遠くの水道管', 0, 4, 1, 'か所', 0)],
    conds: [C('normal', 'ふだんの点検', '遠く2か所以上・あわせて6か所以上'), C('report', 'もれの知らせが来た日', '遠く3か所以上・あわせて5か所以上')],
    run: (v, c) => {
      const [nf, nt] = c === 'normal' ? [2, 6] : [3, 5]; const use = 10 * v.n + 25 * v.f; const ok = use <= 100 && v.f >= nf && v.n + v.f >= nt;
      return out(ok, [{ label: 'バッテリー', v: use, max: 140, goal: 100, bad: use > 100 }, { label: '遠くの水道管', v: v.f, max: 4, goal: nf, bad: v.f < nf }, { label: '回った地点', v: v.n + v.f, max: 10, goal: nt, bad: v.n + v.f < nt }], 'バッテリーの中で、大事な所を回れた。', use > 100 ? 'バッテリーが足りない。' : '回れていない所がある。');
    },
  },
  'friz.r': {
    intro: '冷蔵室の温度を決めよう。中が 4〜8℃ なら牛乳も野菜も安全（3℃より下だと野菜がこおる）。',
    knobs: [K('t', '温度の設定', 0, 15, 1, '℃', 10)],
    conds: [C('normal', 'ふだんの日', '設定どおりの温度になる'), C('summer', '夏でドアの開け閉めが多い日', '中は設定より 3℃ 高くなる')],
    run: (v, c) => {
      const inside = v.t + (c === 'summer' ? 3 : 0); const ok = inside >= 4 && inside <= 8;
      return out(ok, [{ label: '冷蔵室の中', v: inside, max: 20, goal: 8, bad: !ok }], '牛乳も野菜も安全な温度になった。', inside > 8 ? '中の温度が高く、菌がふえやすい。' : '冷えすぎて野菜がこおる。');
    },
  },
  'friz.e': {
    intro: '期限が近い食べ物10個（安全なもの）の行き先を決めよう。期限切れの2個は、安全のため処分ずみ。',
    knobs: [K('d', '値引きして売る（お店は4個まで）', 0, 10, 1, '個', 0), K('z', '冷凍・加工（冷凍庫は3個まで）', 0, 10, 1, '個', 0), K('g', 'フードバンクにわたす', 0, 10, 1, '個', 0)],
    conds: [C('normal', 'ふだんの日', 'フードバンクは5個まで'), C('freezer', '冷凍庫がこわれた日', '冷凍・加工は0個・フードバンクは6個まで')],
    run: (v, c) => {
      const [cz, cg] = c === 'normal' ? [3, 5] : [0, 6]; const tot = v.d + v.z + v.g;
      const ok = tot === 10 && v.d <= 4 && v.z <= cz && v.g <= cg;
      return out(ok, [{ label: '行き先が決まった', v: tot, max: 12, goal: 10, bad: tot !== 10 }, { label: '値引き', v: v.d, max: 10, goal: 4, bad: v.d > 4 }, { label: '冷凍・加工', v: v.z, max: 10, goal: cz, bad: v.z > cz }, { label: 'フードバンク', v: v.g, max: 10, goal: cg, bad: v.g > cg }], '10個とも、すてずに安全な行き先が決まった。', tot !== 10 ? '行き先が決まっていない食べ物がある（すてることになる）。' : '受け入れられる数をこえている所がある。');
    },
  },
  'gear.r': {
    intro: '止まった機械。調べる所をえらぼう（電源 5分・ベルト 10分・モーター 20分）。1=調べる 0=調べない。',
    knobs: [K('p', '電源を調べる', 0, 1, 1, '', 0), K('b', 'ベルトを調べる', 0, 1, 1, '', 0), K('m', 'モーターを調べる', 0, 1, 1, '', 0)],
    conds: [C('noise', 'キーキー音がしてから止まった', '音はベルトのあたり・使える時間 25分'), C('storm', '雷のあとに止まった', '使える時間 10分')],
    run: (v, c) => {
      const time = 5 * v.p + 10 * v.b + 20 * v.m; const [cause, lim] = c === 'noise' ? ['b', 25] : ['p', 10];
      const found = v[cause] === 1; const ok = found && time <= lim;
      return out(ok, [{ label: 'かかった時間', v: time, max: 40, goal: lim, bad: time > lim }, { label: '原因が見つかった', v: found ? 1 : 0, max: 1, bad: !found }], '手がかりに合う所から調べて、時間内に原因が見つかった。', !found ? '原因の所を調べていない。止まる前に何があった？' : '時間がかかりすぎた。');
    },
  },
  'gear.e': {
    intro: '今日の8時間で、どれを直す？ ポンプ（水・100人）・製粉機（食べ物・50人）・街灯（夜の安全）。',
    knobs: [K('p', 'ポンプ', 0, 8, 1, '時間', 0), K('m', '製粉機', 0, 8, 1, '時間', 0), K('l', '街灯', 0, 8, 1, '時間', 0)],
    conds: [C('normal', 'ふだんの日', 'ポンプ 4時間・製粉機 3時間・街灯 2時間で直る'), C('crack', 'ポンプのひびが大きかった日', 'ポンプは 6時間かかる。夜は暗くて危ない')],
    run: (v, c) => {
      const np = c === 'normal' ? 4 : 6; const tot = v.p + v.m + v.l; const done = { p: v.p >= np, m: v.m >= 3, l: v.l >= 2 };
      const ok = tot <= 8 && done.p && (c === 'normal' ? done.m : done.m || done.l);
      return out(ok, [{ label: '使った時間', v: tot, max: 12, goal: 8, bad: tot > 8 }, { label: 'ポンプ', v: v.p, max: 8, goal: np, bad: !done.p }, { label: '製粉機', v: v.m, max: 8, goal: 3, bad: !done.m }, { label: '街灯', v: v.l, max: 8, goal: 2, bad: !done.l }], 'えいきょうの大きい所から直せた。', tot > 8 ? '8時間をこえている。' : 'いちばん多くの人が困る所が、直っていない。');
    },
  },
  'coin.r': {
    intro: '100ミラを、タネ（30 必要）・道具（必要な分）・もしものための貯金（20 以上）に分けよう。',
    knobs: [K('s', 'タネ', 0, 100, 10, 'ミラ', 0), K('t', '道具', 0, 100, 10, 'ミラ', 0), K('k', '貯金', 0, 100, 10, 'ミラ', 0)],
    conds: [C('normal', 'ふだんの春', '道具 40'), C('price', '道具が値上がりした春', '道具 50')],
    run: (v, c) => {
      const nt = c === 'normal' ? 40 : 50; const tot = v.s + v.t + v.k; const ok = tot <= 100 && v.s >= 30 && v.t >= nt && v.k >= 20;
      return out(ok, [{ label: '使ったお金', v: tot, max: 140, goal: 100, bad: tot > 100 }, { label: 'タネ', v: v.s, max: 100, goal: 30, bad: v.s < 30 }, { label: '道具', v: v.t, max: 100, goal: nt, bad: v.t < nt }, { label: '貯金', v: v.k, max: 100, goal: 20, bad: v.k < 20 }], '必要な物を買い、もしもの備えも残せた。', tot > 100 ? '予算をこえている。' : '足りない物がある（または貯金がない）。');
    },
  },
  'coin.e': {
    intro: '毎月のおこづかいから、いくら貯金する？ 毎月 20 は生活に使う。目標の物を期間内に買いたい。',
    knobs: [K('m', '毎月の貯金', 0, 50, 5, 'ミラ', 0)],
    conds: [C('normal', 'ふだん', 'おこづかい 60・6か月で 210'), C('less', 'おこづかいがへった', 'おこづかい 50・8か月で 210')],
    run: (v, c) => {
      const [inc, months] = c === 'normal' ? [60, 6] : [50, 8]; const total = v.m * months; const left = inc - v.m;
      const ok = total >= 210 && left >= 20;
      return out(ok, [{ label: 'たまるお金', v: total, max: 300, goal: 210, bad: total < 210 }, { label: '毎月の生活費', v: left, max: 60, goal: 20, bad: left < 20 }], '生活費を守りながら、目標に届く。', left < 20 ? '生活に使うお金が足りなくなる。' : '期間内に目標に届かない。');
    },
  },
  'cure.r': {
    intro: '医師が指定した支援物資のセットを、川ぞい・丘・井戸の地区に届けよう。予備も1つ以上。',
    knobs: [K('r', '川ぞい', 0, 8, 1, 'セット', 0), K('h', '丘', 0, 8, 1, 'セット', 0), K('w', '井戸', 0, 8, 1, 'セット', 0), K('s', '予備', 0, 4, 1, 'セット', 0)],
    conds: [C('normal', 'ふだんの日', '川ぞい 3・丘 2・井戸 4 人・全部で 11 セット'), C('more', '丘で体調をくずした人がふえた日', '丘 4 人・全部で 12 セット')],
    run: (v, c) => {
      const [nh, tot] = c === 'normal' ? [2, 11] : [4, 12]; const sum = v.r + v.h + v.w + v.s;
      const ok = sum <= tot && v.r >= 3 && v.h >= nh && v.w >= 4 && v.s >= 1;
      return out(ok, [{ label: 'セット', v: sum, max: 16, goal: tot, bad: sum > tot }, { label: '川ぞい', v: v.r, max: 8, goal: 3, bad: v.r < 3 }, { label: '丘', v: v.h, max: 8, goal: nh, bad: v.h < nh }, { label: '井戸', v: v.w, max: 8, goal: 4, bad: v.w < 4 }, { label: '予備', v: v.s, max: 4, goal: 1, bad: v.s < 1 }], '必要な人に1人1セット届き、予備も残った。', sum > tot ? 'セットの数をこえている。' : '届いていない人がいる（または予備がない）。');
    },
  },
  'cure.e': {
    intro: '停電の夜。病院の電池を、人工呼吸器（20 必要）・薬の冷蔵庫（10）・明かり（5）に分けよう。',
    knobs: [K('v', '人工呼吸器', 0, 40, 1, '', 0), K('f', '薬の冷蔵庫', 0, 40, 1, '', 0), K('l', '明かり', 0, 40, 1, '', 0)],
    conds: [C('normal', 'ふつうの停電', '電池 40'), C('long', '停電が長びいた夜', '電池 32・明かりは懐中電灯を足せば 2 でよい')],
    run: (v, c) => {
      const [bat, nl] = c === 'normal' ? [40, 5] : [32, 2]; const tot = v.v + v.f + v.l; const ok = tot <= bat && v.v >= 20 && v.f >= 10 && v.l >= nl;
      return out(ok, [{ label: '使う電気', v: tot, max: 50, goal: bat, bad: tot > bat }, { label: '人工呼吸器', v: v.v, max: 40, goal: 20, bad: v.v < 20 }, { label: '冷蔵庫', v: v.f, max: 40, goal: 10, bad: v.f < 10 }, { label: '明かり', v: v.l, max: 40, goal: nl, bad: v.l < nl }], '命にかかわる機械を朝まで守れた。', tot > bat ? '電池が足りない。' : '朝までもたない機械がある。');
    },
  },
  'link.r': {
    intro: 'アンテナを道のどこに立てる？ 電波は左右 4 まで届く。3つの村すべてに届けたい。',
    knobs: [K('x', 'アンテナの場所', 0, 10, 1, '', 0)],
    conds: [C('normal', 'いつもの村', '村は 2・5・9 の場所'), C('move', '村が引っこした', '村は 0・3・7 の場所')],
    run: (v, c) => {
      const vs = c === 'normal' ? [2, 5, 9] : [0, 3, 7]; const reach = vs.map((p) => Math.abs(p - v.x) <= 4); const ok = reach.every(Boolean);
      return out(ok, vs.map((p, i) => ({ label: `村（${p}）`, v: Math.abs(p - v.x), max: 10, goal: 4, bad: !reach[i] })), '3つの村すべてに電波が届いた。', '電波が届かない村がある（きょりが 4 より遠い）。');
    },
  },
  'link.e': {
    intro: '嵐の知らせを、嵐の何時間前に出す？ お年寄りの避難には時間がかかる。早すぎると予報が外れやすく、信じてもらいにくい。',
    knobs: [K('h', '嵐の何時間前に知らせる', 0, 12, 1, '時間', 0)],
    conds: [C('normal', 'いつもの道', '避難に 6時間・10時間より前は予報があいまい'), C('closed', '橋が通れない日', '遠回りで避難に 8時間')],
    run: (v, c) => {
      const need = c === 'normal' ? 6 : 8; const ok = v.h >= need && v.h <= 10;
      return out(ok, [{ label: '避難にかけられる時間', v: v.h, max: 12, goal: need, bad: v.h < need }, { label: '予報のたしかさ', v: v.h > 10 ? 40 : 90, max: 100, bad: v.h > 10 }], 'みんなが避難でき、知らせも信じてもらえた。', v.h < need ? '避難が間に合わない人が出る。' : '早すぎて、予報がまだあいまい。');
    },
  },
};

/** All settings of a sim (grid), for tests and for the "solutions differ" check. */
export function simGrid(sim: MissionSim): Record<string, number>[] {
  let grid: Record<string, number>[] = [{}];
  for (const k of sim.knobs) {
    const next: Record<string, number>[] = [];
    for (const g of grid) for (let x = k.min; x <= k.max; x += k.step) next.push({ ...g, [k.id]: x });
    grid = next;
  }
  return grid;
}
export const simInit = (sim: MissionSim) => Object.fromEntries(sim.knobs.map((k) => [k.id, k.init]));
