// v5.1 第2地域「水の道の設計」: the village tap, the lab, and the pipe canvas where the child connects each user to a
// water line (drinking / farm-and-factory). Numbers come from s2.ts (unchanged); this file adds the connection rule,
// the leak spots shown on the pipe, the evidence cards and the one-time transfer (a week without rain).
import { S2_CARD_MAP, S2_SCENARIO, s2Simulate, s2Solved, type S2Flow, type S2Order, type S2Scenario } from './s2';

export type Line = 'drink' | 'other';
export type User2 = 'homes' | 'farm' | 'factory';
export const USERS2: { id: User2; label: string; need: number; note: string }[] = [
  { id: 'homes', label: '家庭', need: 40, note: '飲む・料理・おふろ' },
  { id: 'farm', label: '畑', need: 30, note: '作物の水やり' },
  { id: 'factory', label: '工場', need: 20, note: '機械を冷やす・洗う' },
];
/** Which line each user is connected to. Homes on the farm-and-factory line = water that is not tested for drinking. */
export type Conn = Partial<Record<User2, Line>>;
export const connReady = (c: Conn) => USERS2.every((u) => !!c[u.id]);
export function connProblem(c: Conn): string | null {
  if (c.homes === 'other') return '家庭に「飲み水の検査をしていない水」がつながっている。飲めば体をこわすおそれがある。';
  return null;
}
/** Run the network with the child's connections. Homes on the wrong line get 0 safe drinking water (shown, not hidden). */
export function s2Run(ids: string[], conn: Conn, scenario: S2Scenario = 'normal', order: S2Order = 'farm'): S2Flow & { unsafe: boolean } {
  const f = s2Simulate(ids, scenario, order);
  if (conn.homes === 'other') return { ...f, homes: 0, served: f.served - f.homes, unsafe: true };
  return { ...f, unsafe: false };
}
export const s2RunSolved = (f: S2Flow & { unsafe: boolean }) => !f.unsafe && s2Solved(f);
/** Leak spots drawn on the pipe (0–5) */
export const leakSpots = (leak: number) => Math.max(0, Math.min(5, Math.round(leak * 10)));

/** Evidence cards found in this region (lab tests, the tap, the survey of users). */
export const S2_EVID: Record<string, { title: string; text: string }> = {
  x_tap: { title: '村の蛇口', text: '少ししか出ず、茶色い' },
  x_river: { title: '川の水', text: '120 あるが にごっている' },
  x_spring: { title: 'わき水', text: '40・検査ずみで飲める' },
  x_rain: { title: '雨水', text: '雨の日だけ 20・飲み水の基準に合わない' },
  x_order: { title: '浄水の実験', text: 'しずめる→こす→消毒 で飲める水に' },
  x_leak: { title: '古い水道管', text: '送った水の半分がもれる' },
  x_need: { title: '使う人の調査', text: '家庭40（飲める水）・畑30・工場20' },
};
export const planParts = (ids: string[]) => [...new Set(ids.map((id) => S2_CARD_MAP[id]?.part).filter(Boolean) as string[])];

export const S2_TRANSFER: { scenario: S2Scenario; label: string; text: string } = {
  scenario: 'drought', label: S2_SCENARIO.drought.label,
  text: '雨が降らない週が来た。川の水は4割に、わき水は30に、雨水は0。同じ水の道だと家庭の水はどうなる？ 1か所だけ変えて立て直そう。',
};
