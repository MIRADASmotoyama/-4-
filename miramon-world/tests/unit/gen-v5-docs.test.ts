// Generates design/v5-20261208/MISSIONS_12.md and LINKS_13.md from the game modules (so the docs match the code).
// Runs only when GEN_V5_DOCS=1 (skipped in the normal unit run).
import { test } from 'vitest';
import { writeFileSync } from 'node:fs';
import { MISSIONS } from '../../src/core/v5/missions';
import { LINK_SPECS, experiment } from '../../src/core/v5/links5';
import monsters from '../../src/data/monsters.json';

const NAME: Record<string, string> = Object.fromEntries(((monsters as unknown as { monsters: { id: string; name: string }[] }).monsters).map((m) => [m.id, m.name]));
const KIND: Record<string, string> = { allocate: '配分（数をわける）', order: '並べかえ', sort: '分類', pick: '選ぶ（根拠・原因・組み合わせ）' };
const RG: Record<string, string> = { stage01: '第1 グリーンランド', stage02: '第2 アクアバレー', stage03: '第3 ボルトマウンテン' };

test.skipIf(!process.env.GEN_V5_DOCS)('generate v5 docs', () => {
  const mons = [...new Set(MISSIONS.map((m) => m.mon))];
  let md = `# 12体の専門ミッション（加入・進化）— 自動生成（src/core/v5/missions.ts）\n\n`;
  md += `- 仲間になる条件：クイズの正解数ではなく、そのミラモンの専門を「使う」ミッションを最後まで解くこと（加入ミッション）。\n`;
  md += `- 進化の条件：レベル＋2種類の実績＋条件を変えた応用ミッション（初回の進化のみ。2回目以降の進化は従来の確認クイズを残す）。\n`;
  md += `- 採点はルール関数で行い、正解は1つとは限らない。まちがえると「どこがずれているか」だけを説明し（答えは言わない）、何度でもやり直せる。\n`;
  md += `- ドクター・ミラのヒントは4段（問いかけ→注目する所→図や例→解説）。使った段数は記録するが減点しない。\n`;
  md += `- ランダムな操作で通らないことは単体テスト（tests/unit/v5-core.test.ts、各手順400回）で確認。\n\n`;
  md += `| ミラモン | 加入ミッション | 進化ミッション | 主な操作 |\n|---|---|---|---|\n`;
  for (const mon of mons) {
    const r = MISSIONS.find((m) => m.mon === mon && m.kind === 'recruit');
    const e = MISSIONS.find((m) => m.mon === mon && m.kind === 'evo');
    const ops = [...new Set([...(r?.steps ?? []), ...(e?.steps ?? [])].map((s) => KIND[s.kind]))].join('・');
    md += `| ${NAME[mon] ?? mon} | ${r?.title ?? '—'} | ${e?.title ?? '—'} | ${ops} |\n`;
  }
  for (const m of MISSIONS) {
    md += `\n## ${NAME[m.mon] ?? m.mon}：${m.kind === 'recruit' ? '加入' : '進化'}「${m.title}」（${m.id}）\n\n`;
    md += `- 場面：${m.story}\n`;
    if (m.table) md += `- 資料：${m.table.head.join('／')}（${m.table.rows.length}行）\n`;
    m.steps.forEach((s, i) => { md += `- 手順${i + 1}（${KIND[s.kind]}）：${s.prompt}\n`; });
    md += `- わかること：${m.learn}\n`;
    md += `- ヒント：①${m.hints[0]} ②${m.hints[1]} ③${m.hints[2]} ④${m.hints[3]}\n`;
  }
  writeFileSync('design/v5-20261208/MISSIONS_12.md', md);

  let lk = `# ミラリンク13種の実験仕様 — 自動生成（src/core/v5/links5.ts）\n\n`;
  lk += `- 13種すべて維持。新しいリンクは研究所で「説明→予想（よくなる／変わらない／わるくなる）→ リンクなし・ありの実験 → わかったこと → 登録」。\n`;
  lk += `- 実験の数字は、地域ミッションと同じ計算（s1/s2/s3）で出す。ミッションでカードとして使うと数字が実際に変わる。\n`;
  lk += `- **どのリンクも、無くても各地域はクリアできる**（tests/unit/v5-core.test.ts）。\n\n`;
  lk += `| リンク | 意味 | 実験した地域 | はかるもの | なし | あり | 地域ミッションでの効果 | ボス戦 |\n|---|---|---|---|---|---|---|---|\n`;
  for (const l of LINK_SPECS) {
    const ex = experiment(l.id);
    const [a, b] = l.id.split('-');
    lk += `| ${NAME[a] ?? a}×${NAME[b] ?? b} | ${l.meaning} | ${RG[l.region]}${l.scenario ? `（${l.scenario === 'future' ? '雨が少ない年' : '雨が降らない週'}）` : ''} | ${l.measure}${ex.lowerBetter ? '（少ないほどよい）' : ''} | ${ex.without} | ${ex.with} | ${l.questEffect} | ${l.battle} |\n`;
  }
  lk += `\n## 現実の世界\n\n`;
  for (const l of LINK_SPECS) lk += `- **${l.id}**：${l.real}\n`;
  writeFileSync('design/v5-20261208/LINKS_13.md', lk);
});

test.skipIf(!process.env.GEN_V5_DOCS)('mission list for the art-slot generator', () => {
  writeFileSync('design/v5-20261208/missions-slots.json', JSON.stringify(MISSIONS.map((m) => ({ id: m.id, mon: m.mon, kind: m.kind, title: m.title, story: m.story })), null, 1) + '\n');
});
