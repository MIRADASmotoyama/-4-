// v7 (2026-12-13) art slots: hero room, bond games (backdrops + pieces), facilities for the walking maps,
// technology cards, small scene cards, event pictures. Imported by build-art-slots.mjs.
// Files come from the ChatGPT packs via scripts/intake-v7.py (ledger: docs/v7/ASSET_ADOPTION.csv).
import { readdirSync, existsSync } from 'node:fs';

const REF = ['docs/v7/00_DESIGN_DECISIONS.md', 'docs/v7/ASSET_ADOPTION.csv'];
const MON = { tech: 'テックモン', agri: 'アグリモン', ener: 'エネルモン', logi: 'ロジモン', aqua: 'アクアモン', seed: 'シードモン', dro: 'ドロモン', friz: 'フリズモン', gear: 'ギアモン', coin: 'コインモン', cure: 'キュアモン', link: 'リンクモン' };
const FACILITY = { farm: '農場', water_plant: '浄水場', power_plant: '発電所', factory_line: '工場', recycling_center: 'リサイクルセンター', hospital: '病院', telecom: '通信局', research: '研究所', bank: '銀行', warehouse: '倉庫', greenhouse: '温室', office: '事務所' };
const TECH = { smart_farm: 'スマート農業', water_treatment: '水処理', robots: 'ロボット', recycle: 'リサイクル', medical: '医療機器', weather: '気象観測', port: '港の物流', future_transit: '未来の交通' };

export function addV7Slots(add, STYLE) {
  add({ id: 'v7.room.bg', name: 'v7 主人公の部屋', category: 'background', screens: ['主人公の部屋（拠点）'], purpose: '拠点の部屋。机・本棚・宝箱・地図・ベッドなどをタップして使う', file: 'assets/v7/home/hero_room.webp', size: '1672x941', aspect: '16:9', reference: REF, priority: 'A', fallback: 'none', prompt: `Cozy adventurer's bedroom with a desk and tablet, bookshelf, treasure chest, glowing device, world map on the wall, bed, cushion and a big empty carpet in the middle. ${STYLE}` });
  for (const [m, n] of Object.entries(MON)) {
    add({ id: `v7.bond.backdrop.${m}`, name: `v7 専門ゲームの背景：${n}`, category: 'background', screens: [`${n}の専門ゲーム`], purpose: '専門ゲームの盤面の後ろに薄く置く背景', file: `assets/v7/bond/backdrops/${m}.webp`, size: '640x480', aspect: '4:3', reference: REF, priority: 'B', fallback: 'none', prompt: `Soft background for ${n}'s workplace. ${STYLE}` });
  }
  const pdir = 'public/assets/v7/bond/props';
  if (existsSync(pdir)) {
    for (const grp of readdirSync(pdir).sort()) {
      for (const f of readdirSync(`${pdir}/${grp}`).filter((x) => x.endsWith('.webp')).sort()) {
        const k = f.replace(/\.webp$/, '');
        add({ id: `v7.bond.prop.${grp}.${k}`, name: `v7 専門ゲームの部品：${grp}/${k}`, category: 'prop', screens: ['専門ゲーム'], purpose: 'ゲームの盤面に置く部品（透過）', file: `assets/v7/bond/props/${grp}/${f}`, size: '256x256', aspect: '1:1', reference: REF, priority: 'C', transparent: true, fallback: 'none', prompt: `Game piece: ${k.replace(/_/g, ' ')}, transparent background. ${STYLE}` });
      }
    }
  }
  for (const [k, n] of Object.entries(FACILITY)) add({ id: `v7.facility.${k}`, name: `v7 施設：${n}`, category: 'building', screens: ['第4〜8地域・ゴールドシティの歩くマップ'], purpose: '歩くマップの建物（小さい絵。原寸〜1.3倍で表示）', file: `assets/v7/facility/${k}.webp`, size: '約130x75（高精細版 512px が望ましい）', aspect: '自由', reference: REF, priority: 'B', transparent: true, fallback: 'none', prompt: `Isometric ${n} building, transparent background. ${STYLE}` });
  for (const [k, n] of Object.entries(TECH)) add({ id: `v7.tech.${k}`, name: `v7 技術カード：${n}`, category: 'tech', screens: ['ミラモンの話（日本の技術）', '技術図鑑'], purpose: '日本の技術の紹介に添える小さい絵（企業の写真ではない）', file: `assets/v7/tech/${k}.webp`, size: '約150x96', aspect: '自由', reference: REF, priority: 'C', fallback: 'none', prompt: `Small illustration of ${n} technology. ${STYLE}` });
  for (const k of ['s7_before', 's7_after', 's8_before', 's8_after']) add({ id: `v7.scene.${k}`, name: `v7 場面カード：${k}`, category: 'region', screens: ['回復（前と後）の小さい絵'], purpose: '回復の前と後の小さい場面カード', file: `assets/v7/scene/${k}.webp`, size: '約190x135', aspect: '自由', reference: REF, priority: 'C', fallback: 'none', prompt: `Small scene card. ${STYLE}` });
  add({ id: 'v7.event.stage04', name: 'v7 イベント：よみがえった港', category: 'region', screens: ['第4地域のミラモンの話'], purpose: '回復した港の大きな絵', file: 'assets/v7/events/stage04_port.webp', size: '1280x720', aspect: '16:9', reference: REF, priority: 'B', fallback: 'none', prompt: `A rebuilt port with a recycling center. ${STYLE}` });
  add({ id: 'v7.event.stage08', name: 'v7 イベント：100年後の町', category: 'ending', screens: ['エンディング'], purpose: '100年後の町の大きな絵', file: 'assets/v7/events/stage08_future.webp', size: '1280x720', aspect: '16:9', reference: REF, priority: 'B', fallback: 'none', prompt: `A green future town 100 years later. ${STYLE}` });
}
