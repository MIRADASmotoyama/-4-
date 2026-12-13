// Desk playtest by rule-based personas A-E on the PROPOSAL models (机上。実際の児童ではない).
import { it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { S1V2, S2V2, S3V2 } from './proposal-models';
import { OUT, writeJson } from './lib';

function load(name: string) {
  const [head, ...lines] = readFileSync(resolve(OUT, name), 'utf8').replace(/^﻿/, '').trim().split('\n');
  const keys = head.split(',');
  return lines.map((l) => { const v = l.match(/("([^"]|"")*"|[^,]*)(,|$)/g)!.map((x) => x.replace(/,$/, '').replace(/^"|"$/g, '').replace(/""/g, '"')); return Object.fromEntries(keys.map((k, i) => [k, v[i]])); });
}
const pick = (rows: Record<string, string>[], key: string) => rows.find((r) => r.key === key);

it('personas', () => {
  const s1 = load('proposal_stage01_v2_results.csv'); const s2 = load('proposal_stage02_v2_results.csv'); const s3 = load('proposal_stage03_v2_results.csv');
  const res: Record<string, unknown> = { kind: '机上プレイテスト（ルールで動く仮想プレイヤー）。児童のプレイテストではない' };
  const first = (l: { id: string }[]) => l[0]?.id ?? '-';
  const greenest = (l: { id: string; eco: number }[]) => [...l].filter((o) => !o.id.includes(':')).sort((a, b) => b.eco - a.eco)[0]?.id ?? '-';
  const fullRate = (rows: Record<string, string>[], slots: string[]) => { const f = rows.filter((r) => slots.every((s) => r[s])); return f.filter((r) => r.success === 'true').length / f.length; };
  const summarize = (r?: Record<string, string>) => r ? { key: r.key, success: r.success === 'true', out: +r.out, env: +r.env, cost: +r.cost, failType: r.failType, stars: r.stars } : null;
  // A: reads little → always the first (left) card in each slot, no support, no tech
  const aS1 = `water=${first(S1V2.slots.water)} farm=${first(S1V2.slots.farm)} storage=${first(S1V2.slots.storage)} delivery=${first(S1V2.slots.delivery)} support=-`;
  const aS2 = `purifier=${first(S2V2.slots.purifier)} pipe=${first(S2V2.slots.pipe)} monitor=${first(S2V2.slots.monitor)} source=- route=A`;
  const aS3 = `gen=${S3V2.gen[0].id}+${S3V2.gen[1].id} storage=${S3V2.storage[0].id} saving=${S3V2.saving[1].id}`; // tech is already used → the next card
  // D: nature lover → greenest option in every slot
  const dS1 = `water=seed farm=tech storage=link delivery=dro support=cure`; // greenest per slot, skipping a Miramon already placed
  const dS2 = `purifier=${greenest(S2V2.slots.purifier)} pipe=${greenest(S2V2.slots.pipe)} monitor=${greenest(S2V2.slots.monitor)} source=${greenest(S2V2.slots.source)} route=B`;
  // C: "put everything" → every slot + support + a tech card (most effective-looking = first card)
  const cS1 = `water=aqua farm=tech storage=friz delivery=logi support=cure +agri-aqua`;
  const cS2 = `purifier=aqua pipe=gear monitor=link source=seed route=B +agri-aqua`;
  const cS3 = `gen=aqua+gear storage=tech saving=link +aqua-ener+ener-tech`;
  // B: optimiser → cheapest success
  const cheapest = (rows: Record<string, string>[]) => rows.filter((r) => r.success === 'true').sort((a, b) => +a.cost - +b.cost)[0];
  // E: limited time → 3 random full plans; probability of at least one success
  const p1 = fullRate(s1, ['water', 'farm', 'storage', 'delivery']); const p2 = fullRate(s2, ['purifier', 'pipe', 'monitor']); const p3 = fullRate(s3, ['gen1', 'gen2', 'storage', 'saving']);
  const atLeast = (p: number) => Math.round((1 - (1 - p) ** 3) * 1000) / 10;
  res.A_読むのが苦手 = { policy: '各枠の一番左を選ぶ・サポート/カードなし', stage01: summarize(pick(s1, aS1)), stage02: summarize(pick(s2, aS2)), stage03: summarize(pick(s3, aS3)) };
  res.B_最適化が好き = { policy: '最安の成功を探す', stage01: summarize(cheapest(s1)), stage02: summarize(cheapest(s2)), stage03: summarize(cheapest(s3)) };
  res.C_全部のせ = { policy: '全枠＋サポート＋カード', stage01: summarize(pick(s1, cS1)), stage02: summarize(pick(s2, cS2)), stage03: summarize(pick(s3, cS3)) };
  res.D_自然が好き = { policy: '各枠で環境がいちばん良い子', stage01: summarize(pick(s1, dS1)), stage02: summarize(pick(s2, dS2)), stage03: summarize(pick(s3, 'gen=ener+gear storage=friz saving=tech')) };
  res.E_時間が少ない = { policy: '全枠を埋めたプランを3回だけ当てずっぽうで試す', successAtLeastOncePct: { stage01: atLeast(p1), stage02: atLeast(p2), stage03: atLeast(p3) } };
  writeJson('persona_desk_playtest.json', res);
  expect(Object.keys(res).length).toBe(6);
});
