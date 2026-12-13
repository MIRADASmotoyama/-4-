// Builds monster_facility_matrix.csv from the CURRENT rules (既存) and the PROPOSAL models (提案), so the matrix
// can never drift from the numbers that were actually simulated.
import { it, expect } from 'vitest';
import { optionsFor, SLOTS } from '../../../src/core/rules/stage01';
import { STAGE02 } from '../../../src/core/rules/stage02';
import { STAGE03 } from '../../../src/core/rules/stage03';
import { S1V2, S2V2, S3V2 } from './proposal-models';
import { writeCsv, ALL12 } from './lib';

const FAC: Record<string, string> = {
  'S1:water': '第1 水源', 'S1:farm': '第1 畑', 'S1:storage': '第1 保存庫', 'S1:delivery': '第1 配送', 'S1:support': '第1 サポート',
  'S2:purifier': '第2 浄水場', 'S2:pipe': '第2 水道管', 'S2:monitor': '第2 見張り', 'S2:source': '第2 水源・ためる',
  'S3:gen': '第3 発電', 'S3:storage': '第3 ためる', 'S3:saving': '第3 上手に使う',
};
it('matrix', () => {
  const cur: Record<string, Record<string, string>> = Object.fromEntries(ALL12.map((m) => [m, {}]));
  const pro: Record<string, Record<string, string>> = Object.fromEntries(ALL12.map((m) => [m, {}]));
  for (const s of SLOTS) for (const o of optionsFor(s)) cur[o.id][`S1:${s}`] = `費用${o.cost}`;
  for (const [s, l] of Object.entries(STAGE02.slots)) for (const o of l) cur[o.id][`S2:${s}`] = `費用${o.cost}`;
  for (const o of STAGE03.gen) cur[o.id]['S3:gen'] = `${o.label} 費用${o.cost}`;
  for (const o of STAGE03.storage) cur[o.id]['S3:storage'] = `${o.label} 費用${o.cost}`;
  for (const o of STAGE03.saving) cur[o.id]['S3:saving'] = `${o.label.replace(/（.*$/, '')} 費用${o.cost}`;
  const addP = (stage: string, slot: string, o: { id: string; label: string; cost: number; upkeep: number }) => {
    const m = o.id.split(':')[0]; if (!pro[m]) return;
    const k = `${stage}:${slot}`; pro[m][k] = (pro[m][k] ? pro[m][k] + ' / ' : '') + `${o.label} 費用${o.cost}+維持${o.upkeep}`;
  };
  for (const [s, l] of Object.entries(S1V2.slots)) for (const o of l) addP('S1', s, o);
  for (const [s, l] of Object.entries(S2V2.slots)) for (const o of l) addP('S2', s, o);
  for (const o of S3V2.gen) addP('S3', 'gen', o);
  for (const o of S3V2.storage) addP('S3', 'storage', o);
  for (const o of S3V2.saving) addP('S3', 'saving', o);
  const rows = ALL12.map((m) => {
    const r: Record<string, string | number> = { monster: m };
    for (const [k, label] of Object.entries(FAC)) r[label] = [cur[m][k] ? `既存:${cur[m][k]}` : '', pro[m][k] ? `提案:${pro[m][k]}` : ''].filter(Boolean).join(' | ');
    r['既存の配置先数'] = Object.keys(cur[m]).length; r['提案の配置先数'] = Object.keys(pro[m]).length;
    return r;
  });
  writeCsv('monster_facility_matrix.csv', rows);
  expect(rows.length).toBe(12);
});
