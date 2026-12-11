// v6 region plays: the data (no UI imports, so tests can use it too).
export type Bin = 'recycle' | 'burn' | 'staff';
export const BINS: { id: Bin; label: string; sub: string }[] = [
  { id: 'recycle', label: '資源にもどす', sub: '洗って分ければ、また使える' },
  { id: 'burn', label: '燃えるごみ', sub: '資源にもどしにくい物' },
  { id: 'staff', label: '危ない物', sub: 'さわらずにスタッフへ' },
];
export const ITEMS: { id: string; label: string; icon: string; bin: Bin; why: string }[] = [
  { id: 'bottle', label: 'ペットボトル', icon: '🧴', bin: 'recycle', why: 'ペットボトルは洗って集めると、また資源になる' },
  { id: 'can', label: '空きかん', icon: '🥫', bin: 'recycle', why: '金属は、とかして新しい製品になる' },
  { id: 'battery', label: '乾電池', icon: '🔋', bin: 'staff', why: '電池は火が出ることがある。自分でさわらず、スタッフにわたそう' },
  { id: 'net', label: '古い漁網', icon: '🕸️', bin: 'recycle', why: '漁網はプラスチック。集めて資源にもどす取り組みがある' },
  { id: 'paper', label: 'ぬれた紙くず', icon: '📄', bin: 'burn', why: 'よごれてぬれた紙は、資源にもどしにくい' },
  { id: 'lighter', label: 'ライター', icon: '🔥', bin: 'staff', why: 'ライターは火が出る。危ない物はスタッフへ' },
  { id: 'cap', label: 'ボトルのふた', icon: '⚪', bin: 'recycle', why: 'ふたもプラスチック。分けて集めれば資源になる' },
  { id: 'foam', label: '発泡スチロール', icon: '🧊', bin: 'recycle', why: '発泡スチロールは、集めて小さくすると資源になる' },
  { id: 'needle', label: '先のとがった物', icon: '📍', bin: 'staff', why: 'とがった物はけがをする。さわらずにスタッフへ' },
  { id: 'food', label: '食べ残し', icon: '🍙', bin: 'burn', why: '食べ残しは燃えるごみ。海に流れると生き物がこまる' },
];


export type Part = 'box' | 'inside' | 'label';
export const PARTS: { id: Part; label: string }[] = [{ id: 'box', label: '外箱' }, { id: 'inside', label: '中身' }, { id: 'label', label: 'ラベル' }];
export const BOXES: { id: number; to: string; bad?: Part; note: Record<Part, string> }[] = [
  { id: 1, to: 'おもちゃ屋', note: { box: 'きれい', inside: 'ロボットのおもちゃ 1こ', label: 'おもちゃ屋 あて' } },
  { id: 2, to: '文房具店', bad: 'inside', note: { box: 'きれい', inside: 'えんぴつけずりが割れている！', label: '文房具店 あて' } },
  { id: 3, to: 'パン屋', note: { box: 'きれい', inside: 'パンの型 2こ', label: 'パン屋 あて' } },
  { id: 4, to: '花屋', bad: 'label', note: { box: 'きれい', inside: 'じょうろ 1こ', label: 'あて先が書いていない！' } },
  { id: 5, to: '本屋', note: { box: 'きれい', inside: 'ブックスタンド 1こ', label: '本屋 あて' } },
  { id: 6, to: 'おもちゃ屋', bad: 'box', note: { box: 'つぶれて穴があいている！', inside: 'つみき 1セット', label: 'おもちゃ屋 あて' } },
  { id: 7, to: '八百屋', note: { box: 'きれい', inside: 'はかり 1こ', label: '八百屋 あて' } },
  { id: 8, to: '学校', note: { box: 'きれい', inside: '工作キット 1こ', label: '学校 あて' } },
];


export type Lane = 'online' | 'boat';
export const CARDS: { id: string; who: string; method: Lane; need?: string }[] = [
  { id: 'a', who: 'Aさん（70代）', method: 'online', need: '使い方の手伝い' },
  { id: 'b', who: 'Bさん（40代）', method: 'boat' },
  { id: 'c', who: 'Cさん（10代）', method: 'online' },
  { id: 'd', who: 'Dさん（80代）', method: 'boat', need: '港まで送る手伝い' },
  { id: 'e', who: 'Eさん（30代）', method: 'online' },
  { id: 'f', who: 'Fさん（60代）', method: 'online', need: '冷やして保存する薬' },
  { id: 'g', who: 'Gさん（50代）', method: 'boat' },
  { id: 'h', who: 'Hさん（20代）', method: 'online' },
  { id: 'i', who: 'Iさん（70代）', method: 'boat', need: '冷やして保存する薬' },
  { id: 'j', who: 'Jさん（90代）', method: 'online', need: '使い方の手伝い' },
];
export const LANES: { id: Lane; label: string; max: number }[] = [
  { id: 'online', label: 'オンラインの枠（通信で先生と話す）', max: 6 },
  { id: 'boat', label: '本土へ行く船の便（対面）', max: 4 },
];


export const CELL = 56;
export const COLS = 12;
export const ROWS = 7;
// hazard cells [col,row]: water = 浸水のおそれ（川ぞい）, slide = 土砂くずれのおそれ（がけの下）
export const FLOOD = new Set(['0,5', '1,5', '2,5', '3,5', '4,5', '5,5', '6,5', '7,5', '8,5', '9,5', '10,5', '11,5', '3,4', '4,4', '5,4', '6,4', '7,6', '8,6']);
export const SLIDE = new Set(['8,1', '8,2', '9,2', '7,1']);
export const SHELTER: [number, number] = [10, 0];
export const GROUPS: { id: string; label: string; homes: number; at: [number, number]; routes: { id: string; label: string; path: [number, number][] }[] }[] = [
  { id: 'a', label: '川ぞい地区（3世帯）', homes: 3, at: [1, 4], routes: [
    { id: 'a1', label: '川ぞいの近道', path: [[1, 4], [1, 5], [6, 5], [10, 5], [10, 0]] },
    { id: 'a2', label: '学校の前を通る道', path: [[1, 4], [1, 2], [6, 2], [6, 0], [10, 0]] },
  ] },
  { id: 'b', label: '商店街（4世帯）', homes: 4, at: [5, 3], routes: [
    { id: 'b1', label: 'がけの下の道', path: [[5, 3], [7, 3], [7, 1], [9, 1], [10, 0]] },
    { id: 'b2', label: '公園をぬける道', path: [[5, 3], [5, 0], [10, 0]] },
    { id: 'b3', label: '橋をわたる道', path: [[5, 3], [5, 4], [9, 4], [9, 0], [10, 0]] },
  ] },
  { id: 'c', label: '丘の下の地区（3世帯）', homes: 3, at: [10, 3], routes: [
    { id: 'c1', label: 'がけぞいの階段', path: [[10, 3], [9, 3], [9, 2], [9, 1], [10, 0]] },
    { id: 'c2', label: '大回りの坂道', path: [[10, 3], [11, 3], [11, 0], [10, 0]] },
  ] },
];
export const cellsOf = (path: [number, number][]) => {
  const out: string[] = [];
  for (let i = 1; i < path.length; i++) {
    const [x0, y0] = path[i - 1]; const [x1, y1] = path[i];
    const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0));
    for (let k = 0; k <= n; k++) out.push(`${x0 + Math.sign(x1 - x0) * k},${y0 + Math.sign(y1 - y0) * k}`);
  }
  return out;
};
export const danger = (path: [number, number][]) => { const c = cellsOf(path); return { flood: c.some((x) => FLOOD.has(x)), slide: c.some((x) => SLIDE.has(x)) }; };

