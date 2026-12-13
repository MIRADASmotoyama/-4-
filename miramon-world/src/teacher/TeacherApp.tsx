// Teacher review prototype (separate build: vite.teacher.config.ts → dist-teacher/).
// Reads a student's submission code, lets the teacher score criteria A/B/C (partial credit),
// comment, mark an oral answer, confirm or request revision, and outputs a signed evaluation code.
// PROTOTYPE: the signing key lives in this browser's localStorage. This is NOT production teacher
// authentication (see design/core-redesign/TEACHER_REVIEW_DESIGN.md).
import { useEffect, useState } from 'react';
import config from '../data/inquiry-config.json';
import monsters from '../data/monsters.json';
import { contentOf, decodeSubmission, encodePublicKey, generateTeacherKeys, sha256Hex, signEvaluation, type EvaluationPayload, type SubmissionPayload } from '../core/evalcode';

const KEY = 'miramon-teacher/v1';
interface Rec { evaluationId: string; evalVersion: number; sub: SubmissionPayload; points: Record<string, number>; comment: string; oral: boolean; status: 'approved' | 'needsRevision'; at: number; code: string }
interface TState { keys?: { publicJwk: JsonWebKey; privateJwk: JsonWebKey; keyId: string }; records: Rec[] }
const STAGE: Record<string, string> = { stage01: '第1ステージ グリーンランド', stage02: '第2ステージ アクアバレー', stage03: '第3ステージ ボルトマウンテン' };
const monName = (id: string) => (monsters.monsters as { id: string; name: string }[]).find((m) => m.id === id)?.name ?? id;

function load(): TState {
  try { const v = JSON.parse(localStorage.getItem(KEY) ?? ''); if (v && Array.isArray(v.records)) return v; } catch { /* empty */ }
  return { records: [] };
}

export function TeacherApp() {
  const [st, setSt] = useState<TState>(load);
  useEffect(() => { localStorage.setItem(KEY, JSON.stringify(st)); }, [st]);
  const [subText, setSubText] = useState('');
  const [sub, setSub] = useState<SubmissionPayload | null>(null);
  const [hashOk, setHashOk] = useState<boolean | null>(null);
  const [points, setPoints] = useState<Record<string, number>>({ A: 0, B: 0, C: 0 });
  const [comment, setComment] = useState('');
  const [oral, setOral] = useState(false);
  const [out, setOut] = useState('');
  const [err, setErr] = useState('');

  const makeKeys = async () => { const k = await generateTeacherKeys(); setSt((s) => ({ ...s, keys: k })); };
  const read = async () => {
    setOut(''); setErr('');
    const p = decodeSubmission(subText);
    if (!p) { setSub(null); setErr('提出コードを読めませんでした（MWS1. から始まるコード）。'); return; }
    setSub(p);
    setHashOk((await sha256Hex(contentOf({ id: p.submissionId, version: p.version, method: p.method, reason: p.reason, monsters: p.monsters, kind: p.kind }))) === p.contentHash);
    const prev = [...st.records].reverse().find((r) => r.sub.submissionId === p.submissionId && r.sub.version === p.version);
    setPoints(prev ? { ...prev.points } : { A: 0, B: 0, C: 0 });
    setComment(prev?.comment ?? '');
    setOral(prev?.oral ?? false);
  };
  const total = config.criteria.reduce((a, c) => a + Math.max(0, Math.min(c.max, Math.floor(points[c.id] || 0))), 0);
  const issue = async (status: 'approved' | 'needsRevision') => {
    if (!sub || !st.keys) return;
    const evaluationId = `ev_${sub.submissionId}_${sub.version}`;
    const prev = st.records.filter((r) => r.evaluationId === evaluationId);
    const evalVersion = prev.length ? Math.max(...prev.map((r) => r.evalVersion)) + 1 : 1;
    const payload: EvaluationPayload = { evaluationId, evalVersion, submissionId: sub.submissionId, submissionVersion: sub.version, contentHash: sub.contentHash, points: status === 'approved' ? { ...points } : { A: 0, B: 0, C: 0 }, status, comment: comment.slice(0, 300), oral, at: Date.now(), keyId: st.keys.keyId };
    const code = await signEvaluation(payload, st.keys.privateJwk);
    setOut(code);
    setSt((s) => ({ ...s, records: [...s.records, { evaluationId, evalVersion, sub, points: payload.points, comment: payload.comment, oral, status, at: payload.at, code }] }));
  };
  const edit = (r: Rec) => { setSub(r.sub); setHashOk(true); setPoints({ ...r.points }); setComment(r.comment); setOral(r.oral); setOut(''); window.scrollTo(0, 0); };

  return (
    <div className="t-wrap" data-testid="teacher">
      <h1 style={{ margin: 0, fontSize: 22 }}>MIRAMON WORLD 講師用 評価ツール（試作）</h1>
      <div className="t-card t-warn">
        これは試作版です。署名用のキーはこのブラウザの中だけに保存されます。生徒が同じ端末でこのツールを開ける状態では、生徒が自分で承認できてしまうため、<b>正式な講師認証ではありません</b>。生徒の端末ではこのツールを開かないでください。研究ポイントは自動では付きません。先生が「確定」したコードを生徒の端末で読みこんだときだけ付きます。
      </div>
      <div className="t-card">
        <h2>1. 確認キー</h2>
        {st.keys ? (
          <>
            <div>キーID：<b data-testid="t-keyid">{st.keys.keyId}</b>（生徒の端末の「先生用：確認キーの登録」に下のコードを入力します）</div>
            <textarea readOnly value={encodePublicKey(st.keys.publicJwk)} data-testid="t-pubkey" onFocus={(e) => e.currentTarget.select()} />
          </>
        ) : <button type="button" onClick={makeKeys} data-testid="t-genkey">キーをつくる</button>}
      </div>
      <div className="t-card">
        <h2>2. 生徒の提出を読む</h2>
        <textarea value={subText} onChange={(e) => setSubText(e.target.value)} placeholder="MWS1. から始まる提出コード" data-testid="t-sub" />
        <button type="button" onClick={read} disabled={!subText.trim()} data-testid="t-read">読む</button>
        {err && <div className="t-ng">{err}</div>}
        {sub && (
          <table style={{ marginTop: 8 }} data-testid="t-subview">
            <tbody>
              <tr><th>生徒（ニックネーム）</th><td>{sub.nickname}</td></tr>
              <tr><th>ステージ</th><td>{STAGE[sub.stageId] ?? sub.stageId}</td></tr>
              <tr><th>ミッション</th><td>{sub.missionId === 'reflection' ? 'クリア後のふりかえり：じぶんの解決策' : sub.missionId}</td></tr>
              <tr><th>提出内容（方法）</th><td>{sub.method}</td></tr>
              <tr><th>理由</th><td>{sub.reason || '（なし。口頭で聞いてもOK）'}</td></tr>
              <tr><th>選んだミラモン</th><td>{sub.monsters.map(monName).join('・')}</td></tr>
              <tr><th>種類</th><td>{sub.kind === 'game' ? 'ゲームの計画でためした案' : '探究のみ（ゲームでは計算していない案）'}</td></tr>
              <tr><th>ゲームの結果</th><td>{sub.gameResult || '—'}</td></tr>
              <tr><th>版</th><td>第{sub.version}版 {hashOk === false && <span className="t-ng">（内容の確認値が一致しません）</span>}</td></tr>
            </tbody>
          </table>
        )}
      </div>
      {sub && st.keys && (
        <div className="t-card">
          <h2>3. 評価（部分点OK）</h2>
          <div className="t-muted">模範解答との一致・文章の長さ・難しい言葉の多さでは評価しません。口頭の説明も評価に入れられます。</div>
          {config.criteria.map((c) => (
            <div key={c.id} className="t-crit">
              <b style={{ width: 210 }}>{c.id}. {c.label}</b>
              <input type="number" min={0} max={c.max} value={points[c.id] ?? 0} onChange={(e) => setPoints((p) => ({ ...p, [c.id]: Number(e.target.value) }))} data-testid={`t-pt-${c.id}`} />
              <span>/ {c.max}</span><span className="t-muted">{c.guide}</span>
            </div>
          ))}
          <div>合計：<b data-testid="t-total">{total}</b> / {config.rpMaxPerSubmission}</div>
          <div style={{ marginTop: 6 }}>コメント（生徒に表示）<textarea value={comment} onChange={(e) => setComment(e.target.value)} style={{ fontFamily: 'inherit', fontSize: 15 }} data-testid="t-comment" /></div>
          <label><input type="checkbox" checked={oral} onChange={(e) => setOral(e.target.checked)} data-testid="t-oral" /> 口頭で説明を聞いて評価した</label>
          <div style={{ marginTop: 8 }}>
            <button type="button" onClick={() => issue('approved')} data-testid="t-approve">確定する</button>
            <button type="button" className="sub" onClick={() => issue('needsRevision')} data-testid="t-revise">修正を依頼する</button>
          </div>
          {out && (
            <div style={{ marginTop: 8 }}>
              <div className="t-ok">評価コードができました。生徒の端末の「先生の評価コードを入れる」に入力してください。</div>
              <textarea readOnly value={out} data-testid="t-out" onFocus={(e) => e.currentTarget.select()} />
            </div>
          )}
        </div>
      )}
      <div className="t-card">
        <h2>4. 記録</h2>
        {st.records.length === 0 && <div className="t-muted">まだ記録はありません。</div>}
        <table><tbody>
          {[...st.records].reverse().map((r) => (
            <tr key={`${r.evaluationId}-${r.evalVersion}`}>
              <td>{new Date(r.at).toLocaleString('ja-JP')}</td><td>{r.sub.nickname}</td><td>{r.sub.method}</td>
              <td>{r.status === 'approved' ? `確定 ${Object.values(r.points).reduce((a, b) => a + b, 0)}点` : '修正依頼'}（評価 第{r.evalVersion}版）</td>
              <td><button type="button" className="sub" onClick={() => edit(r)}>評価を修正</button></td>
            </tr>
          ))}
        </tbody></table>
      </div>
    </div>
  );
}
