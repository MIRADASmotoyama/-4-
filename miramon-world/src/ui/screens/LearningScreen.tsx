// Learning log (2026-12-07): quizzes (first answer kept), written answers (未回答 / 未評価 distinct), deep-dive
// challenges, a TEACHER PROTOTYPE (no authentication — not a production grading feature) and a parent report that is
// only shown / printed / downloaded locally. Nothing is sent over the network.
import { SHOW_TEACHER_PROTO } from '../../core/buildFlags';
import { useMemo, useState } from 'react';
import { Btn, CloseBtn, useGame } from '../components/common';
import { Icon } from '../components/Icon';
import { QuizRunner, WriteBox } from '../components/Quiz';
import { closeOverlay } from '../../core/engine';
import { store } from '../../core/store';
import { sfx } from '../../core/audio';
import { playerLevel, v4r, writeStatus, type LogEntry } from '../../core/v4';
import { ADVANCED } from '../../content/pack';
import { MONSTER_MAP } from '../../content/monsters';
import { TECH_MAP } from '../../content/techs';
import econ from '../../data/pack/economy_learning.json';
import { diaryCards, reportRegions } from '../../content/diary';
import { linkLines, missionLines, questLines, researchLines } from '../../core/v5/record';
import { regionNote, type RegionNote } from '../../core/v5/note51';

/** v4.1: the rubric in use is 0–2 (3 levels). The original plan had 0–3 (4 levels); scores are not converted. */
export const RUBRIC_NOTE = '講師ルーブリックは 0〜2 の3段階（0：まだ、1：一つできる、2：複数を使って説明できる）。元の案の 0〜3（4段階）とは段階の数がちがうため、数値をそのまま比べないでください。';

type Tab = 'diary' | 'think' | 'log' | 'write' | 'challenge' | 'teacher' | 'report';
const STAGE_NAME: Record<string, string> = { prologue: 'プロローグ', stage01: 'グリーンランド', stage02: 'アクアバレー', stage03: 'ボルトマウンテン', evolution: '進化', future: '技術', lesson: '授業' };
const RUBRIC = econ.learningLog.rubric as { name: string; '0': string; '1': string; '2': string }[];

/** Written prompts that always appear (so 未回答 is visible), by stage. */
export function writeSlots(stages: Record<string, string>): { eventId: string; stage: string; prompt: string }[] {
  const P = econ.learningLog.writePrompts;
  const out: { eventId: string; stage: string; prompt: string }[] = [];
  for (const st of ['stage01', 'stage02', 'stage03']) {
    if (stages[st] === 'locked') continue;
    out.push({ eventId: `write:${st}.impact`, stage: st, prompt: P[2] }, { eventId: `write:${st}.method`, stage: st, prompt: P[1] });
    if (stages[st] === 'cleared') out.push({ eventId: `write:${st}.invest`, stage: st, prompt: st === 'stage01' ? P[3] : P[4] });
  }
  if (stages.stage03 === 'cleared') out.push({ eventId: 'write:dream', stage: 'stage03', prompt: P[5] });
  return out;
}

export function LearningScreen() {
  const g = useGame();
  const s = g.save;
  const [tab, setTab] = useState<Tab>((g.ui.overlayParams.tab as Tab) ?? 'diary');
  const log = v4r(s).log;
  const quizzes = Object.values(log).filter((e) => e.kind === 'quiz' || e.kind === 'board').sort((a, b) => a.createdAt - b.createdAt);
  const slots = writeSlots(s.stages);
  const extra = Object.values(log).filter((e) => e.writtenText && !slots.some((x) => x.eventId === e.eventId));
  const [ch, setCh] = useState<string | null>(null);
  const tabs: [Tab, string, string][] = [['diary', '冒険日記', 'book'], ['think', '考えた記録', 'scope'], ['log', 'クイズの記録', 'check'], ['write', '自分の考え', 'quest'], ['challenge', '発展問題', 'star'], ['teacher', '講師用（試作）', 'lock'], ['report', '保護者レポート', 'poster']];
  if (!SHOW_TEACHER_PROTO) tabs.splice(tabs.findIndex((t) => t[0] === 'teacher'), 1); // student build: no teacher scoring
  return (
    <div className="lg" data-testid="learning">
      <div className="b5-head"><span className="panel-title"><Icon name="poster" size={28} />学習記録</span>
        <div className="tabs">{tabs.map(([k, l, ic]) => <button key={k} className={`tab ${tab === k ? 'on' : ''}`} onClick={() => { sfx('click'); setTab(k); }} data-testid={`lgtab-${k}`}><Icon name={ic} size={22} />{l}</button>)}</div>
      </div>
      <CloseBtn onClick={closeOverlay} />
      <div className="lg-body">
        {tab === 'diary' && (
          <div className="diary" data-testid="diary">
            {diaryCards(s).map((c) => (
              <div key={c.stage} className="diary-card" data-testid={`diary-${c.stage}`}>
                <div className="diary-title">{c.title}</div>
                <div className="diary-sec"><b>学んだこと</b>{c.learned.map((t, i) => <div key={i}>・{t}</div>)}</div>
                <div className="diary-sec"><b>発見</b>{c.found.map((t, i) => <div key={i}>・{t}</div>)}</div>
                <div className="diary-sec next" data-testid={`diary-next-${c.stage}`}><b>次の目標</b><div>{c.next}</div></div>
              </div>
            ))}
            {!diaryCards(s).length && <div className="lg-row">冒険を始めると、ここに日記ができるよ。</div>}
          </div>
        )}
        {tab === 'think' && <ThinkRecord />}
        {tab === 'log' && (
          <>
            <div className="muted" style={{ fontWeight: 800 }}>まちがえても大丈夫。説明を読んで再挑戦した記録も、学びのあしあとだよ。最初の答えは先生が見るために残しているよ。</div>
            {quizzes.length === 0 && <div className="lg-row">まだ記録がないよ。</div>}
            {quizzes.map((e) => (
              <div key={e.eventId} className="lg-row" data-testid={`lg-${e.eventId}`}>
                <span className="st">{STAGE_NAME[e.stage] ?? e.stage}</span> <b>{e.prompt}</b>
                <div style={{ fontSize: 15 }}>はじめの答え：{e.firstAnswer}　／　さいごの答え：{e.latestAnswer}　／　回数 {e.attempts}</div>
              </div>
            ))}
          </>
        )}
        {tab === 'write' && (
          <>
            {slots.map((w) => (
              <div key={w.eventId}><span className="st chip mini">{STAGE_NAME[w.stage]}・{writeStatus(log[w.eventId])}</span><WriteBox eventId={w.eventId} stage={w.stage} prompt={w.prompt} compact /></div>
            ))}
            {extra.map((e) => <div key={e.eventId} className="lg-row"><span className="st">{STAGE_NAME[e.stage] ?? e.stage}・{writeStatus(e)}</span> <b>{e.prompt}</b><div>{e.writtenText}</div></div>)}
          </>
        )}
        {tab === 'challenge' && (
          <>
            <div className="muted" style={{ fontWeight: 800 }}>町の掲示板：ミラ博士の発展問題（自由にチャレンジ。本編の進行には関係ないよ）。</div>
            {ADVANCED.map((a) => {
              const open = s.stages[a.stage] !== 'locked';
              const doneQ = !!log[`quiz:${a.id}`];
              return (
                <div key={a.id} className="lg-row" data-testid={`adv-${a.id}`} style={{ opacity: open ? 1 : 0.5 }}>
                  <span className="st">{STAGE_NAME[a.stage]}</span> <b>{a.prompt}</b>
                  {open ? <div className="row" style={{ gap: 6, marginTop: 4 }}><Btn size="small" onClick={() => setCh(a.id)} testId={`adv-go-${a.id}`}>{doneQ ? 'もう一度' : 'チャレンジ'}</Btn>{doneQ && <span className="chip mini ok">挑戦ずみ</span>}</div> : <div className="muted">この地域に行くと挑戦できる</div>}
                  {open && doneQ && <WriteBox eventId={`write:adv.${a.id}`} stage={a.stage} prompt={a.writePrompt} compact />}
                </div>
              );
            })}
            {ch && (() => { const a = ADVANCED.find((x) => x.id === ch)!; return <QuizRunner items={[{ id: a.id, prompt: a.prompt, options: a.options, answerIndex: a.answerIndex, explanation: a.explanation }]} stage={a.stage} title="発展問題" onCancel={() => setCh(null)} onDone={() => setCh(null)} />; })()}
          </>
        )}
        {tab === 'teacher' && SHOW_TEACHER_PROTO && <TeacherProto log={log} slots={slots} />}
        {tab === 'report' && <ParentReport />}
      </div>
    </div>
  );
}

/** v5.1: the concrete path of thinking in one region (first idea → evidence → changes → result → different day). */
function NoteCard({ n }: { n: RegionNote }) {
  const row = (k: string, v: React.ReactNode, id: string) => <div className="v51-note-row" data-testid={`note-${n.stage}-${id}`}><b>{k}</b><span>{v}</span></div>;
  return (
    <div className="panel v51-note" style={{ padding: 10 }} data-testid={`note-${n.stage}`}>
      <b style={{ fontSize: 19 }}>{STAGE_NAME[n.stage]}：考えの道すじ</b>
      {row('最初の考え', <>{n.firstIdea ?? '—'}{n.firstPlan && <><br /><small>最初の作戦：{n.firstPlan.join('・')}（予想 {n.firstPred ?? '—'} → 結果 {n.firstValue ?? '—'}）</small></>}</>, 'first')}
      {row('根拠にした記録', n.evidence.length ? n.evidence.join('・') : 'まだえらんでいない', 'evidence')}
      {row('変えたこと', n.changes.length ? <ul style={{ margin: 0, paddingLeft: 18 }}>{n.changes.map((c, i) => <li key={i}>{c}</li>)}</ul> : n.runs ? '1回で決めた' : '—', 'changes')}
      {row('結果', n.result ? `最後の回の${n.valueName} ${n.result.value}（${n.result.passed ? '目標に届いた回がある' : 'まだ目標に届いていない'}）` : '—', 'result')}
      {row('別の日（転用）', n.transfer ? `同じ作戦の予想 ${n.transfer.pred ?? '—'} → 実際 ${n.transfer.same ?? '—'}${n.transfer.after !== undefined ? ` → ${n.transfer.changed}で ${n.transfer.after}` : ''}` : 'まだ', 'transfer')}
      {row('自分で／ヒント', n.help.maxHint ? `ヒントを ${n.help.maxHint}段目まで使った（自分で ${n.help.selfRuns}回・ヒントのあと ${n.help.supportedRuns}回）` : `自分で考えた（${n.help.selfRuns}回）`, 'help')}
    </div>
  );
}

/** v5 (§13): how the child thought, per region, plus missions / link experiments / investment research. */
function ThinkRecord() {
  const g = useGame();
  const s = g.save;
  const regions = (['stage01', 'stage02', 'stage03'] as const).map((st) => ({ st, lines: questLines(s, st) })).filter((r) => r.lines.length);
  const other: [string, string[]][] = [['得意分野ミッション', missionLines(s)], ['ミラリンク実験', linkLines(s)], ['投資の調べ学習', researchLines(s)]];
  return (
    <div className="col" style={{ gap: 10 }} data-testid="think">
      <div className="muted" style={{ fontWeight: 800 }}>正解かどうかより、「どう考えて、どう変えたか」の記録です。自分の言葉で書いた考えは、先生が読みます（自動で点数はつきません）。</div>
      {!regions.length && <div className="muted">まだ記録がないよ。プロジェクト本部の「探究ミッション」から始めよう。</div>}
      {(['stage01', 'stage02', 'stage03'] as const).map((st) => { const n = regionNote(s, st); return n ? <NoteCard key={`n-${st}`} n={n} /> : null; })}
      {regions.map((r) => <div key={r.st} className="panel" style={{ padding: 10 }} data-testid={`think-${r.st}`}><b style={{ fontSize: 19 }}>{STAGE_NAME[r.st]}</b><ul style={{ margin: '4px 0 0', fontWeight: 700 }}>{r.lines.map((l, i) => <li key={i}>{l}</li>)}</ul></div>)}
      {other.filter(([, xs]) => xs.length).map(([t, xs]) => <div key={t} className="panel" style={{ padding: 10 }}><b style={{ fontSize: 19 }}>{t}</b><ul style={{ margin: '4px 0 0', fontWeight: 700 }}>{xs.map((l, i) => <li key={i}>{l}</li>)}</ul></div>)}
    </div>
  );
}

function TeacherProto({ log, slots }: { log: Record<string, LogEntry>; slots: { eventId: string; stage: string; prompt: string }[] }) {
  const entries = [...slots.map((w) => log[w.eventId] ?? { eventId: w.eventId, stage: w.stage, prompt: w.prompt, writtenText: '' } as LogEntry), ...Object.values(log).filter((e) => e.writtenText && !slots.some((w) => w.eventId === e.eventId))];
  const setScore = (id: string, k: number, v: number) => store.setSave((s) => { const e = s.v4!.log[id]; if (!e) return; const sc = e.teacherScore ? [...e.teacherScore] : [0, 0, 0, 0]; sc[k] = v; e.teacherScore = sc; e.updatedAt = Date.now(); });
  const setComment = (id: string, t: string) => store.setSave((s) => { const e = s.v4!.log[id]; if (e) e.teacherComment = t.slice(0, 400); });
  return (
    <>
      <div className="proto-band" data-testid="teacher-proto">講師用の試作です：ログインや本人確認がなく、この端末の中だけに保存されます。本番の評価機能ではありません。点数で能力を自動判定しません。記述の採点待ちで冒険は止まりません。<br />{RUBRIC_NOTE}</div>
      {entries.map((e) => {
        const st = writeStatus(e);
        return (
          <div key={e.eventId} className="lg-row" data-testid={`t-${e.eventId}`}>
            <span className="st">{STAGE_NAME[e.stage] ?? e.stage}・{st}</span> <b>{e.prompt}</b>
            <div style={{ margin: '4px 0' }}>{e.writtenText || <span className="muted">未回答</span>}</div>
            {e.writtenText && (
              <>
                {RUBRIC.map((r, k) => (
                  <div key={r.name} className="rubric"><span>{r.name}</span>{[0, 1, 2].map((v) => <button key={v} type="button" className={e.teacherScore?.[k] === v ? 'on' : ''} title={r[String(v) as '0']} onClick={() => setScore(e.eventId, k, v)} data-testid={`rb-${e.eventId}-${k}-${v}`}>{v}</button>)}</div>
                ))}
                <textarea defaultValue={e.teacherComment ?? ''} rows={2} style={{ width: '100%', fontFamily: 'inherit', fontSize: 15, userSelect: 'text' }} placeholder="講師コメント" onBlur={(ev) => setComment(e.eventId, ev.target.value)} />
              </>
            )}
          </div>
        );
      })}
    </>
  );
}

/** Report text (also used for the local download). */
export function reportHtml(): string {
  const s = store.get().save;
  const v = v4r(s);
  const esc = (t: string) => t.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]!);
  const owned = Object.keys(s.monsters).filter((k) => !s.monsters[k as 'tech']?.borrowed);
  const sec = (t: string, body: string) => `<h2>${esc(t)}</h2>${body}`;
  const S = econ.learningLog.reportSections;
  const regions = reportRegions(s, RUBRIC.map((r) => r.name), writeSlots(s.stages));
  const ul = (xs: string[]) => `<ul>${xs.map((x) => `<li>${esc(x)}</li>`).join('')}</ul>`;
  return `<!doctype html><html lang="ja"><meta charset="utf-8"><title>MIRAMON WORLD 学習レポート</title><body style="font-family:sans-serif;max-width:800px;margin:auto">`
    + `<h1>MIRAMON WORLD 学習レポート（${esc(s.player.name)}）</h1><p>作成：${new Date().toLocaleDateString('ja-JP')}　※この端末で作成。外部には送信していません。</p>`
    + sec(S[0], `<p>ぼうけんレベル ${playerLevel(v.xp)}／解決した地域：${['stage01', 'stage02', 'stage03'].filter((x) => s.stages[x] === 'cleared').map((x) => STAGE_NAME[x]).join('・') || 'なし'}／仲間 ${owned.length}体</p>`)
    + sec(S[1], `<p>技術：${s.techs.map((t) => esc(TECH_MAP[t]?.name ?? t)).join('、') || 'なし'}</p><p>仲間の専門：${owned.map((k) => esc(MONSTER_MAP[k as 'tech'].name)).join('、')}</p>`)
    + regions.map((r) => `<h2>${esc(r.title)}</h2>`
      + `<h3>探究力（考えたすじみち）</h3>${ul(r.inquiry)}`
      + `<h3>知識（クイズ）</h3>${ul(r.knowledge)}`
      + `<h3>投資の判断（練習・任意）</h3>${ul(r.invest)}`
      + `<h3>記述（本人の原文）と講師所見</h3>${r.writes.length ? `<table border="1" cellpadding="4" style="border-collapse:collapse;width:100%"><tr><th>問い</th><th>状態</th><th>本人の記述</th><th>講師所見</th></tr>${r.writes.map((w) => `<tr><td>${esc(w.prompt)}</td><td>${w.status}</td><td>${esc(w.text) || '（未回答）'}</td><td>${esc(w.teacher)}</td></tr>`).join('')}</table>` : '<p>未回答</p>'}`).join('')
    + [['得意分野ミッション', missionLines(s)], ['ミラリンク実験', linkLines(s)], ['投資の調べ学習（理由を見直す。もうけは評価しない）', researchLines(s)]].filter(([, xs]) => (xs as string[]).length).map(([t, xs]) => `<h2>${esc(t as string)}</h2>${ul(xs as string[])}`).join('')
    + `<p style="font-size:13px">※「未回答」はまだ書いていないもの、「未評価」は書いたが講師がまだ見ていないもの。講師所見は試作機能（認証なし）で記録したものです。${esc(RUBRIC_NOTE)}</p>`
    + sec(S[5], `<p>${esc(v.log['write:dream']?.writtenText || '未回答')}</p>`)
    + `</body></html>`;
}

function ParentReport() {
  const html = useMemo(() => reportHtml(), []);
  const download = () => {
    const blob = new Blob([html], { type: 'text/html' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = 'miramon_report.html';
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  };
  return (
    <>
      <div className="row" style={{ gap: 8 }}>
        <Btn icon="poster" onClick={() => window.print()} testId="report-print">印刷する</Btn>
        <Btn icon="save" onClick={download} testId="report-download">この端末に保存（HTML）</Btn>
        <span className="muted" style={{ fontWeight: 800 }}>本人・保護者が確認してから共有してね。インターネットには送信しません。</span>
      </div>
      <div className="print-area lg-row" data-testid="report" style={{ userSelect: 'text' }} dangerouslySetInnerHTML={{ __html: html.replace(/^.*<body[^>]*>/s, '').replace('</body></html>', '') }} />
    </>
  );
}
