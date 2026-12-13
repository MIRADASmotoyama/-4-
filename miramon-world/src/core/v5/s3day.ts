// v5.1 第3地域「あしたの電気」: the hospital call, the control room and the day the child steps through block by block.
// Numbers come from s3.ts (unchanged). This file adds evidence cards, the first short block and the transfer day.
import { S3_CARD_MAP, type Block, type S3Day, type WeatherId } from './s3';

export const S3_EVID: Record<string, { title: string; text: string }> = {
  y_hospital: { title: '病院', text: '一日中 15 使う。止められない' },
  y_plant: { title: '古い発電所', text: 'いつも 40 しかつくれない' },
  u_homes: { title: '家庭のメーター', text: '夕方 35・夜 25 と多い' },
  u_factory: { title: '工場のメーター', text: '昼 30・夕方 10' },
  y_use: { title: '時間ごとの使用量', text: '朝50・昼65・夕方65・夜40' },
  y_forecast: { title: 'あしたの天気予報', text: 'くもり・夕方から強い風' },
};
export const planKinds = (ids: string[]) => [...new Set(ids.map((id) => S3_CARD_MAP[id]?.kind).filter(Boolean) as string[])];
/** The first block that runs short (or null). */
export const firstShort = (day: S3Day): Block | null => day.blocks.find((b) => b.short > 0)?.block ?? null;
export const S3_MAIN: WeatherId = 'cloudy_windy';
export const S3_TRANSFER: { weather: WeatherId; label: string; text: string } = {
  weather: 'rainy_calm', label: '雨で風のない日',
  text: '次の日の予報は「一日中 雨。風はほとんどない」。同じ計画だと、どの時間が足りなくなる？ 1か所だけ変えて立て直そう。',
};
/** Spots in the town scene (the hospital call). */
export const S3_SPOTS = [
  { id: 'hospital', label: '病院', x: 72, y: 38, find: 'y_hospital', text: '病院の先生「夕方になると明かりがちらつくんです。手術の機械は一日中 15 の電気を使います。止められません」' },
  { id: 'plant', label: '古い発電所', x: 22, y: 30, find: 'y_plant', text: '発電所のメーター：どの時間も 40。これ以上は つくれない。' },
  { id: 'homes', label: '家の電気メーター', x: 46, y: 66, find: 'u_homes', text: '家庭のメーター：朝 15・昼 5・夕方 35・夜 25。夕方に料理やおふろでたくさん使う。' },
  { id: 'factory', label: '工場のメーター', x: 86, y: 74, find: 'u_factory', text: '工場のメーター：朝 10・昼 30・夕方 10・夜 0。昼に機械をいちばん動かす。' },
  { id: 'school', label: '学校', x: 32, y: 72, text: '学校：朝 10・昼 15・夕方 5。夜はだれもいない。' },
];
