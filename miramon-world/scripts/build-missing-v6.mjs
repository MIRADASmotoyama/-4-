// v6 final: 最終完成に必要な画像素材の一覧（docs/v6/MISSING_ASSETS.csv）を作る。
// 既存の59件（v6 の差し込み枠）＋ 第4〜8地域とゴールドシティの歩行マップ・建物・地形・施設・到着イベント・解決パズル・ミニゲーム・エンディング。
// 実行：node scripts/build-missing-v6.mjs（docs/v6/MISSING_ASSETS.csv を上書き。旧版は docs/v6/MISSING_ASSETS_v6_59.csv に残す）
import { readFileSync, writeFileSync, existsSync, copyFileSync, mkdirSync } from 'node:fs';

const OUT = 'docs/v6/MISSING_ASSETS.csv';
const OLD = 'docs/v6/MISSING_ASSETS_v6_59.csv';
if (!existsSync(OLD)) copyFileSync(OUT, OLD);

const STYLE = '明るい冒険RPGのセル塗り、紺の輪郭線、青・白・クリーム・黄色が基調、子ども向けでこわすぎない。画像の中に文字・ロゴ・実在企業のマーク・数値を入れない。既存の正式原画のコピーにしない。';
const TOP = '斜め上から見下ろす（3/4 俯瞰）歩行マップ用。';
const TR = '透過背景（PNG で作成→WebP 可）、余白は少なめ、足元（接地点）を画像の下端中央に。';

const rows = [];
const add = (r) => rows.push({ status: '未制作', pack: '', ...r });

// ---- 既存59件（v6 の差し込み枠：登録済み／未登録）
const oldCsv = readFileSync(OLD, 'utf8').replace(/^﻿/, '').trim().split(/\r?\n/).slice(1);
const parse = (line) => { const out = []; let cur = '', q = false; for (const ch of line) { if (ch === '"') q = !q; else if (ch === ',' && !q) { out.push(cur); cur = ''; } else cur += ch; } out.push(cur); return out; };
const BOSS = { dusttide: 'S4 ダストタイド：青緑・灰の波と岩の巨人、容器と網、橙のコア。ギミック演出は流入・回収・分別の3か所', stopgear: 'S5 ストップギア：藍・黄土の機械巨人、歯車と信号灯。組立・検品・出荷の信号', mistcall: 'S6 ミストコール：淡紫・水色の霧と結晶の巨人。通信・移動・物資の封印', stormguard: 'S7 ストームガード：濃紺・灰青の岩と雲の巨人、盾。危険路の閉鎖と安全ルート', centralcore: 'S8 セントラル・コア：深青・紫・金、3つの資源リングを持つ制御結晶。食料・水・電力の3領域' };
for (const line of oldCsv) {
  const [pri, kind, id, slot, what, screen, now, size, memo, path] = parse(line);
  const stage = (id.match(/stage0\d/) || screen.match(/stage0\d/) || [/gold/.test(id) ? 'gold' : /ending/.test(id) ? 'ending' : 'all'])[0];
  let prompt = `${what}。${memo ? memo + '。' : ''}${STYLE}`;
  let fmt = /透過/.test(size) ? 'PNG（透過）→ WebP' : 'WebP（PNG 可）';
  if (kind === 'ボス') { const b = id.split('.').pop(); prompt = `${BOSS[b] ?? what}。全身、左前方を向く 3/4、${TR}768×768 以上。${STYLE}`; fmt = 'PNG（透過）→ WebP'; }
  if (kind === '住民') prompt = `${what}。全身、正面〜やや斜め、${TR}年齢・性別・体型は多様に。職業がわかる服装。${STYLE}`;
  if (kind === '戦闘背景') prompt = `${what}。キャラクターを左（幅8〜48%）と右（55〜94%）に置くので、中央下は平らな地面、上部は空。重要物は端に寄せる。${STYLE}`;
  if (kind === '回復前後') prompt = `${what}。同じ構図・同じカメラで「前（困っている）」「後（回復した）」の2枚。人物は小さめ。${STYLE}`;
  if (kind === '遊びの部品') { fmt = 'PNG（透過）→ WebP、または SVG'; prompt = `${what}。アイコン1つずつ別ファイル、正方形、輪郭太め、小さくても形がわかる。${STYLE}`; }
  add({ pri, kind, stage, id, path: path || `public/assets/v6/${kind === '遊びの部品' ? 'play' : 'misc'}/${id.replace(/^v6\./, '').replace(/\./g, '_')}_*.webp`, size, fmt, use: `${screen}（${slot}）`, now, prompt, memo: kind === '住民' ? 'ゲームのデータ（この枠ID・人物）を優先。パックの NPC25 は役割案が別なので、採用時はこの枠に合わせる' : memo, origin: 'v6（既存59件）' });
}
const PACK = { stage04: 's4', stage05: 's5', stage06: 's6' };
for (const r of rows) if (/^v6\.recovery\.stage0[456]/.test(r.id)) { r.pack = `パック候補あり（assets/v6/backgrounds/${PACK[r.stage]}_before/after.webp・最新指定パス未照合・採用前に確認）`; r.status = '候補あり（未採用）'; }

// ---- 歩行マップ（第4〜8地域・ゴールドシティ）：パック layouts/*_layout.json（1050×680 の設計図）と同じ配置で作る
const WALK = {
  stage04: { name: 'トレードポート（港と河口）', look: '川が海に注ぐ港町。河口の水門、市場、砂浜、船着き場、分別場。岸壁の広い通路', sites: { river: ['川の出口（水門）', '石づくりの小さな水門と網、川から海へ流れる'], market: ['市場', '屋根つきの屋台が並ぶ市場、回収箱つき'], beach: ['海岸', '砂浜とごみ回収箱、流木'], dock: ['港', '小さな漁船と桟橋'], sort: ['分別場', '屋根つきの分別小屋、色分けされたかご'] }, props: ['回収箱（3色）', '漁網と浮き', '流れてきた容器（汚くしすぎない）', '防波堤のブロック'] },
  stage05: { name: 'テックシティ（工場の町）', look: '小さな工場がならぶ町。注文所、組立棟、検品棟、梱包・出荷場、設備室。安全通路は黄色い線', sites: { orders: ['注文所', '窓口のある事務所'], assembly: ['組立', 'ロボットアームが見える組立棟（ロゴなし）'], inspect: ['検品', '検品台と明るい窓の建物'], pack: ['梱包・出荷', '段ボールがならぶ出荷場とトラックの積み場'], maint: ['設備室', '工具棚のある設備小屋'] }, props: ['ベルトコンベア（短い部品）', '段ボール箱の山', '安全通路の床ライン', '信号灯（赤・黄・緑）'] },
  stage06: { name: 'ライフアイランド（島の診療所）', look: '小さな島。診療所、予約係の小屋、港、通信塔、物資庫。坂道と石段', sites: { clinic: ['診療所', '白い壁と緑の十字（赤十字は使わない）'], patients: ['予約係', '窓口のある小さな事務所'], ferry: ['港', '定期船と桟橋'], tower: ['通信塔', '丘の上のアンテナ塔'], supply: ['物資庫', '箱が積まれた倉庫'] }, props: ['定期船', '物資の箱（医療用と分かる緑の帯）', '石段と手すり', 'ベンチと木陰'] },
  stage07: { name: 'リカバリータウン（川沿いの町）', look: '大雨のあとの川沿いの町。川は遠景、住宅、高台の地図担当、避難所（体育館）、備蓄庫。安全な道と危険な道が見分けられる', sites: { river: ['川沿い（家から見るだけ）', '堤防と水位標（近づかない演出）'], hill: ['地図担当', '高台の案内所と大きな地図板（文字なし）'], shelter: ['避難所', '体育館のような建物'], homes: ['住宅', '川沿いの家々'], stock: ['備蓄庫', '水と毛布の箱がある倉庫'] }, props: ['通行止めの柵（危険な道）', '安全ルートの矢印タイル（文字なし）', '土のう', '水たまり（浅い・こわくない）'] },
  stage08: { name: 'ミラセントラル（未来都市）', look: '8地域の技術が集まる中央都市。食料設備、浄水設備、発電設備、復興記録館、中央広場', sites: { food: ['食料設備', '屋内農場と冷蔵倉庫'], water: ['浄水設備', 'ろ過タンクと水路'], power: ['発電設備', '太陽光パネルと蓄電池の建物'], archive: ['復興記録', 'これまでの地域の記念品がある記録館'], homes: ['中央広場', '噴水と広場、住宅'] }, props: ['食料・水・電気をつなぐパイプと電線', '案内塔（文字なし）', '花だん', '街灯'] },
  gold: { name: 'ゴールドシティ（金融の町）', look: '発展編の町。銀行、市場、学習所、投資研究所、広場。きらきらしすぎず落ち着いた金色と白', sites: { bank: ['銀行', '柱のある建物（実在の銀行に似せない）'], market: ['市場', '屋台の並ぶ通り'], learn: ['学習所', '黒板のある小さな学校'], invest: ['投資研究所', 'グラフ（数値なし）を掲げた研究所'], square: ['広場', 'コインの噴水'] }, props: ['ベンチ', '花だん', '案内板（文字なし）', 'コインの噴水（小）'] },
};
for (const [st, w] of Object.entries(WALK)) {
  const base = `public/assets/v6/walk/${st}`;
  const pri = st === 'gold' ? 'B' : 'A';
  add({ pri, kind: '歩行マップ（地形の地面）', stage: st, id: `v6.walk.${st}.ground`, path: `${base}/ground.webp`, size: '2100x1360（設計図 1050×680 の2倍）', fmt: 'WebP（PNG 可）', use: `${w.name}の歩行マップの地面（Phaser の地図の一番下の層）`, now: '歩行マップは未実装（調査は Quest6 の調査画面）', prompt: `${TOP}${w.look}。地面・道・水辺・草地・段差だけを描き、建物と人物は描かない（別ファイル）。道はキャラクターが歩ける幅（64px 以上）。パックの配置図 layouts/${st === 'gold' ? 'gold' : 's' + st.slice(-1)}_layout.json の場所に建物用の空き地を残す。${STYLE}`, memo: 'パックに配置図（SVG/PNG）のみ。地形の正式画像は未制作', pack: `配置図のみ（layouts/${st === 'gold' ? 'gold' : 's' + st.slice(-1)}_map_schematic.svg）` });
  add({ pri: 'B', kind: '歩行マップ（地形タイル）', stage: st, id: `v6.walk.${st}.tiles`, path: `${base}/tiles.webp`, size: '512x512（64×64 のタイル 8×8）', fmt: 'PNG（透過）→ WebP', use: '地面の継ぎ目・水辺の縁・段差・道の角（地図を広げるとき用）', now: '手続き的な描画（既存の地域と同じ）', prompt: `${TOP}${w.look}の地形タイル集。草地、道（まっすぐ・角・T字・十字）、水辺の縁（4方向と角）、段差、橋。64×64 で継ぎ目なくつながること。${STYLE}`, memo: '地面の1枚絵（ground）があれば必須ではない' });
  for (const [sid, [nm, desc]] of Object.entries(w.sites)) {
    add({ pri, kind: '歩行マップ（建物・施設）', stage: st, id: `v6.walk.${st}.bld.${sid}`, path: `${base}/bld_${sid}.webp`, size: '384x384', fmt: 'PNG（透過）→ WebP', use: `${w.name}の「${nm}」（調べる場所。タップで調査）`, now: '調査画面の場所ボタン（文字）', prompt: `${TOP}${desc}。建物1つだけ、${TR}入口が手前に見える。${STYLE}`, memo: `パックの仮アイコン assets/v6/props/*.svg は配置確認用（正式採用しない）` });
  }
  w.props.forEach((p, i) => add({ pri: 'C', kind: '歩行マップ（小物）', stage: st, id: `v6.walk.${st}.prop${i + 1}`, path: `${base}/prop_${i + 1}.webp`, size: '192x192', fmt: 'PNG（透過）→ WebP', use: `${w.name}の飾り・通れない物`, now: 'なし', prompt: `${TOP}${p}。1つだけ、${TR}${STYLE}`, memo: '' }));
  if (st !== 'gold') add({ pri: 'B', kind: '到着イベント', stage: st, id: `v6.event.${st}.arrive`, path: `public/assets/v6/event/${st}_arrive.webp`, size: '1280x720', fmt: 'WebP（PNG 可）', use: 'Quest6 到着（Arrive6）の最初の場面', now: '地域背景の仮の色＋文字', prompt: `${w.name}に主人公たちが着いた場面。町の困りごとが一目でわかる（${w.look}）。主人公は後ろ姿で小さめ（どの見た目でも合うように）。ボスはまだ出さない。${STYLE}`, memo: 'パック ASSET_AUDIT の s*_event に対応（未制作）' });
}

// ---- 解決パズル（全8地域）
add({ pri: 'B', kind: '解決パズル（住民の協力カード）', stage: 'all', id: 'v6.puzzle.resident.*', path: 'public/assets/v6/puzzle/resident_<id>.webp（24種：resident_store, resident_truck, resident_filter … src/data/v6/stages.json の units）', size: '256x256', fmt: 'PNG（透過）→ WebP', use: 'Puzzle6 の「住民の協力」ピース（主担当の枠に置ける）', now: '文字のピース', prompt: `住民が手伝う道具や仕事のアイコン（例：保存庫、トラック、ろ過フィルター、避難所の受付）。人物の顔は描かず道具中心、正方形、${STYLE}`, memo: '24種の一覧は stages.json の units を参照' });
add({ pri: 'C', kind: '解決パズル（協力チップ・リンク）', stage: 'all', id: 'v6.puzzle.ui', path: 'public/assets/v6/puzzle/chip.webp / link_on.webp / link_off.webp / evo.webp', size: '各 96x96', fmt: 'PNG（透過）→ WebP', use: 'Puzzle6 の協力チップ（2まい）・ミラリンク★・進化の印', now: 'CSS の丸と★', prompt: `丸い協力チップ（黄色と紺）、光るミラリンクの星（点灯・消灯の2枚）、進化の矢印マーク。${STYLE}`, memo: '' });
add({ pri: 'C', kind: '推理ボード（カードの絵）', stage: 'all', id: 'v6.board.icons', path: 'public/assets/v6/board/fact.webp / cause.webp / impact.webp / rumor.webp', size: '各 96x96', fmt: 'PNG（透過）→ WebP', use: 'Board3View の列見出し（事実・原因・影響・うわさ）', now: '文字の見出し', prompt: `虫めがね（事実）、歯車（原因）、波紋（影響）、吹き出しに？（うわさ）の4つのアイコン。${STYLE}`, memo: '' });

// ---- ミニゲーム（地域の仕事）の追加部品
const PLAY = [
  ['stage04', 'Play4Harbor', '回収・分別のベルトと3つのかごの背景', '1024x400'],
  ['stage05', 'Play5Line', '組立→検品→出荷のライン（横長）の背景', '1024x400'],
  ['stage06', 'Play6Clinic', '予約表のボード（曜日の枠・オンライン/対面/船の便の色分け）', '1024x480'],
  ['stage07', 'Play7Hazard', '町の地図（タイル 6×5 で重ねられる下絵、川・高台・避難所の位置は stage07 データに合わせる）', '960x800'],
  ['stage08', 'Play8Diorama', '食料・水・電気の3つの設備をつなぐジオラマ台', '1024x560'],
];
for (const [st, scr, what, size] of PLAY) add({ pri: 'B', kind: 'ミニゲーム（背景・台）', stage: st, id: `v6.play.${st}.board`, path: `public/assets/v6/play/${st}_board.webp`, size, fmt: 'WebP（PNG 可）', use: `${scr} の遊びの台（部品アイコンは別の行）`, now: 'CSS の四角', prompt: `${what}。上に部品やカードを置くので、模様は控えめ、中央は明るい無地に近く。${STYLE}`, memo: '' });

// ---- エンディング・ゴールドシティ・共通
for (let i = 1; i <= 8; i++) add({ pri: 'B', kind: 'エンディング（ふり返りカード）', stage: 'ending', id: `v6.ending.card.stage0${i}`, path: `public/assets/v6/ending/stage0${i}.webp`, size: '640x360', fmt: 'WebP（PNG 可）', use: 'Ending6 のふり返り（8地域が回復した姿）', now: '地域名の文字', prompt: `第${i}地域が回復したあとの明るい風景、住民とミラモンが小さく笑っている。回復後の絵（v6.recovery.*.after / 第1〜3地域の回復絵）と同じ場所に見えるように。${STYLE}`, memo: i <= 3 ? '第1〜3地域は既存の回復絵を縮小して使える可能性あり（流用可否を確認）' : '' });
add({ pri: 'C', kind: 'エンディング（修了証の枠）', stage: 'ending', id: 'v6.ending.certificate', path: 'public/assets/v6/ending/certificate_frame.webp', size: '1200x850', fmt: 'PNG（透過）→ WebP', use: 'Ending6 の修了証（名前・日付は画面の文字で入れる）', now: 'CSS の枠', prompt: `賞状の飾り枠だけ。四すみに8地域を表す小さな紋章（葉・水・雷・波・歯車・十字なしの診療所・家・結晶）。中央は無地。${STYLE}`, memo: '' });
add({ pri: 'C', kind: 'ゴールドシティ（住民）', stage: 'gold', id: 'v6.gold.npc.*', path: 'public/assets/v6/npc/gold_<site>.webp（bank, market, learn, invest, square の5人）', size: '512x512', fmt: 'PNG（透過）→ WebP', use: 'Gold6Screen の案内役', now: 'コインモンとミラ博士のみ', prompt: `ゴールドシティで働く住民（銀行の窓口係、市場の店主、学習所の先生、研究所の研究員、広場の案内係）。全身、${TR}${STYLE}`, memo: '実在の銀行・証券会社の制服やロゴに似せない' });

// ---- 書き出し
const COLS = ['番号', '優先度', '種類', '地域', 'ID（差し込み枠）', '正式な保存先', 'サイズ（px）', '形式', '用途（使う画面）', 'いまの表示（代わり）', '状態', 'パックの候補', '画像生成指示', 'メモ', '出どころ'];
const esc = (v) => { const s = String(v ?? ''); return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s; };
const order = { A: 0, B: 1, C: 2 };
rows.sort((a, b) => (order[a.pri] ?? 9) - (order[b.pri] ?? 9));
const lines = [COLS.join(','), ...rows.map((r, i) => [i + 1, r.pri, r.kind, r.stage, r.id, r.path, r.size, r.fmt, r.use, r.now, r.status, r.pack, r.prompt, r.memo, r.origin ?? 'v6 final で追加'].map(esc).join(','))];
writeFileSync(OUT, '﻿' + lines.join('\n') + '\n');
// 30KB ルール：地域ごとにも分けて書き出す（中身は MISSING_ASSETS.csv と同じ）
mkdirSync('docs/v6/missing_assets', { recursive: true });
const groups = {};
rows.forEach((r, i) => { (groups[r.stage] ??= []).push([i + 1, r]); });
for (const [g, list] of Object.entries(groups)) writeFileSync(`docs/v6/missing_assets/${g}.csv`, '\uFEFF' + [COLS.join(','), ...list.map(([n, r]) => [n, r.pri, r.kind, r.stage, r.id, r.path, r.size, r.fmt, r.use, r.now, r.status, r.pack, r.prompt, r.memo, r.origin ?? 'v6 final で追加'].map(esc).join(','))].join('\n') + '\n');
const by = {}; for (const r of rows) by[r.kind] = (by[r.kind] ?? 0) + 1;
console.log(`${rows.length} rows →`, OUT); console.log(by);
