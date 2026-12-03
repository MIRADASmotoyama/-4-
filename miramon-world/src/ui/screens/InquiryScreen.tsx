// "じぶんの解決策" (inquiry bonus). Optional; never needed to progress.
// The student writes a short idea, hands a code to the teacher, and reads back the teacher's signed
// evaluation code. Research points (RP) change only when a verified teacher code is applied.
import { useMemo, useState } from 'react';
import { Btn, CloseBtn, MonImg, useGame } from '../components/common';
import { Icon } from '../components/Icon';
import { MONSTER_MAP } from '../../content/monsters';
import { roleOf } from '../../content/actions';
import { featureOpen } from '../../content/discovery';
import { INQUIRY, STATUS_LABEL, applyEvaluation, canSubmit, editSubmission, newSubmission, rankFor, submit } from '../../core/inquiry';
import { contentOf, decodePublicKey, encodeSubmission, keyIdOf, sha256Hex, verifyEvaluation } from '../../core/evalcode';
import { closeOverlay, saveNow, toast } from '../../core/engine';
import { store } from '../../core/store';
import type { MonsterId, Submission } from '../../core/types';
import { sfx } from '../../core/audio';

const METHOD_IDEAS: Record<string, string[]> = {
  stage03: ['学校や家の屋根に太陽光パネルをつける', '電気を使う時間をみんなで分ける', '風と太陽の発電を組み合わせる', '夜のために電気をためておく'],
};
const REASON_IDEAS = ['昼に電気が余っていたから', '夕方に電気が足りなかったから', '自然への負担を少なくしたいから', '費用が少なくてすむから'];

export function InquiryScreen() {
  const g = useGame();
  const s = g.save;
  const stage = (g.ui.overlayParams.stage as string) ?? 'stage03';
  const mine = s.inquiry.submissions.filter((x) => x.stageId === stage);
  const [curId, setCurId] = useState<string | null>(mine[mine.length - 1]?.id ?? null);
  const cur = s.inquiry.submissions.find((x) => x.id === curId) ?? null;
  const owned = Object.values(s.monsters).filter((x) => x && !x.borrowed).map((x) => x!.id);
  const [code, setCode] = useState('');
  const [evalText, setEvalText] = useState('');
  const [keyText, setKeyText] = useState('');
  const [showKey, setShowKey] = useState(false);
  const [msg, setMsg] = useState('');
  const best = s.stageBest[stage];
  const gameSummary = useMemo(() => (best?.success ? `ゲームの計画で成功：${best.team.map((t) => MONSTER_MAP[t as MonsterId]?.name ?? t).join('・')}（${Object.entries(best.score).map(([k, v]) => `${k}${v}`).join('・')}）` : ''), [best]);

  if (!featureOpen(s, 'own_solution')) {
    return <div className="screen disc-screen" data-testid="inquiry"><div className="sheet"><CloseBtn onClick={closeOverlay} /><div className="panel" style={{ margin: 'auto', padding: 20, fontWeight: 800 }}>ボルトマウンテンの課題を解決すると、「じぶんの解決策」が書けるようになるよ。</div></div></div>;
  }
  const put = (next: Submission) => store.setSave((sv) => { sv.inquiry.submissions = sv.inquiry.submissions.map((x) => (x.id === next.id ? next : x)); });
  const create = () => {
    const n = newSubmission(stage, 'reflection');
    store.setSave((sv) => { sv.inquiry.submissions.push(n); });
    setCurId(n.id);
    setCode('');
  };
  const edit = (f: Parameters<typeof editSubmission>[1]) => { if (cur) { const n = editSubmission(cur, f); if (n !== cur) { put(n); setCode(''); } } };
  const send = async () => {
    if (!cur || !canSubmit(cur)) return;
    const n = submit(cur);
    put(n);
    saveNow();
    const hash = await sha256Hex(contentOf(n));
    setCode(encodeSubmission({ submissionId: n.id, version: n.version, stageId: n.stageId, missionId: n.missionId, nickname: s.player.name, method: n.method, reason: n.reason, monsters: n.monsters, kind: n.kind, gameResult: n.gameResult, contentHash: hash }));
    sfx('ok');
    setMsg('先生に出したよ！ 先生の確認を待つあいだも、ゲームはそのまま続けられるよ。');
  };
  const showCode = async () => {
    if (!cur) return;
    const hash = await sha256Hex(contentOf(cur));
    setCode(encodeSubmission({ submissionId: cur.id, version: cur.version, stageId: cur.stageId, missionId: cur.missionId, nickname: s.player.name, method: cur.method, reason: cur.reason, monsters: cur.monsters, kind: cur.kind, gameResult: cur.gameResult, contentHash: hash }));
  };
  const readEval = async () => {
    const st = store.get().save.inquiry;
    const v = await verifyEvaluation(evalText, st.teacherKeys);
    if (!v.ok) { sfx('ng'); setMsg(v.reason === 'unknownKey' ? 'この端末に登録された先生のキーでは確かめられないコードだよ。' : 'コードが正しくないみたい。先生にもう一度出してもらおう。'); return; }
    const sub = st.submissions.find((x) => x.id === v.payload.submissionId);
    if (!sub) { sfx('ng'); setMsg('この端末にない提出のコードだよ。'); return; }
    const r = applyEvaluation(st, v.payload, await sha256Hex(contentOf(sub)));
    if (!r.ok) {
      sfx('ng');
      setMsg(r.reason === 'duplicate' || r.reason === 'stale' ? 'このコードはもう読みこみずみだよ（ポイントは2回もらえない）。' : r.reason === 'changed' ? '先生に出したあとで内容を変えたので、このコードは使えないよ。新しい内容を先生に見てもらおう。' : 'このコードは使えないよ。');
      return;
    }
    store.setSave((sv) => { sv.inquiry = r.state; });
    saveNow();
    sfx(r.record.status === 'approved' ? 'fanfare' : 'ok');
    setEvalText('');
    setMsg(r.record.status === 'approved' ? `先生が確定したよ！ 研究ポイント ${r.delta >= 0 ? '+' : ''}${r.delta}（合計 ${r.state.rp}）` : '先生から「なおしてもう一度」のコメントがあるよ。');
    if (r.record.status === 'approved') toast(`研究ポイント +${r.delta}`);
  };
  const addKey = async () => {
    const jwk = decodePublicKey(keyText);
    if (!jwk) { sfx('ng'); setMsg('キーのコードが正しくないよ。'); return; }
    const keyId = await keyIdOf(jwk);
    store.setSave((sv) => { if (!sv.inquiry.teacherKeys.some((k) => k.keyId === keyId)) sv.inquiry.teacherKeys = [...sv.inquiry.teacherKeys, { keyId, jwk, addedAt: Date.now() }].slice(-5); });
    saveNow();
    setKeyText('');
    setMsg(`先生の確認キー（${keyId}）を登録したよ。`);
  };
  const locked = cur?.status === 'pending';
  return (
    <div className="screen disc-screen" data-testid="inquiry">
      <div className="sheet">
        <div className="sheet-head">
          <span className="panel-title"><Icon name="hint" size={30} />じぶんの解決策（探究ボーナス）</span>
          <div className="chip" data-testid="rp">研究ポイント {s.inquiry.rp}　{rankFor(s.inquiry.rp)}</div>
        </div>
        <CloseBtn onClick={closeOverlay} />
        <div className="scroll dc-body">
          <div className="muted" style={{ fontSize: 14 }}>書かなくてもゲームは進められるよ。短くてOK。先生に口で説明してもいいよ（先生が記録してくれる）。研究ポイントは先生が確定したときだけ増えるよ。</div>
          {!cur && <div style={{ margin: 12 }}><Btn variant="gold" icon="hint" onClick={create} testId="inq-new">じぶんの解決策を考える</Btn></div>}
          {cur && (
            <div className="col" style={{ gap: 8 }}>
              <div className="row"><span className="chip" data-testid="inq-status">{STATUS_LABEL[cur.status]}</span><span className="muted">第{cur.version}版</span>{cur.teacherComment && <span className="chip" style={{ background: '#fff6c9' }} data-testid="inq-comment">先生より：{cur.teacherComment}</span>}{cur.oral && <span className="chip">口頭で説明ずみ</span>}</div>
              {locked && <div className="muted" style={{ fontSize: 13 }}>先生の確認待ちだよ。なおすと新しい版になって、もう一度見てもらうことになるよ。</div>}
              {cur.status === 'approved' && <div className="muted" style={{ fontSize: 13 }}>確定ずみ。書きなおすと新しい版として、先生がもう一度見てくれるよ（今のポイントはそのまま）。</div>}
              <b>① どんな方法で解決する？</b>
              <div className="row" style={{ flexWrap: 'wrap', gap: 6 }}>{(METHOD_IDEAS[stage] ?? []).map((t) => <button key={t} type="button" className={`tab ${cur.method === t ? 'on' : ''}`} onClick={() => edit({ method: t })}>{t}</button>)}</div>
              <input className="inq-input" maxLength={INQUIRY.limits.method} value={cur.method} placeholder="じぶんの言葉で書いてもいいよ" onChange={(e) => edit({ method: e.target.value })} data-testid="inq-method" />
              <b>② その理由は？（なくてもOK）</b>
              <div className="row" style={{ flexWrap: 'wrap', gap: 6 }}>{REASON_IDEAS.map((t) => <button key={t} type="button" className={`tab ${cur.reason === t ? 'on' : ''}`} onClick={() => edit({ reason: t })}>{t}</button>)}</div>
              <input className="inq-input" maxLength={INQUIRY.limits.reason} value={cur.reason} placeholder="短くてOK" onChange={(e) => edit({ reason: e.target.value })} data-testid="inq-reason" />
              <b>③ 力を借りたいミラモン（3ひきまで）</b>
              <div className="row" style={{ flexWrap: 'wrap', gap: 6 }}>
                {owned.map((m) => (
                  <button key={m} type="button" className={`pick mini ${cur.monsters.includes(m) ? 'on' : ''}`} onClick={() => edit({ monsters: cur.monsters.includes(m) ? cur.monsters.filter((x) => x !== m) : [...cur.monsters, m].slice(0, 3) })} data-testid={`inq-mon-${m}`}>
                    <MonImg id={m} style={{ width: 44, height: 44, objectFit: 'contain' }} /><span>{MONSTER_MAP[m].name}<small style={{ display: 'block' }}>{roleOf(m)?.role}</small></span>
                  </button>
                ))}
              </div>
              <b>④ この案は？</b>
              <div className="row" style={{ gap: 6 }}>
                <button type="button" className={`tab ${cur.kind === 'game' ? 'on' : ''}`} disabled={!gameSummary} onClick={() => edit({ kind: 'game', gameResult: gameSummary })} data-testid="inq-kind-game">ゲームの計画でためした</button>
                <button type="button" className={`tab ${cur.kind === 'inquiry' ? 'on' : ''}`} onClick={() => edit({ kind: 'inquiry', gameResult: '' })} data-testid="inq-kind-inquiry">現実で調べたい（ゲームではためしていない）</button>
              </div>
              {cur.kind === 'game' && cur.gameResult && <div className="muted" style={{ fontSize: 13 }}>{cur.gameResult}</div>}
              {cur.kind === 'inquiry' && <div className="muted" style={{ fontSize: 13 }}>ゲームでは計算していない案だよ。ほんとうにうまくいくかは、調べたり先生と話したりして考えよう。</div>}
              <div className="row" style={{ gap: 8 }}>
                <Btn variant="gold" onClick={send} disabled={!canSubmit(cur)} testId="inq-submit">先生に出す</Btn>
                {cur.status !== 'draft' && <Btn size="small" onClick={showCode} testId="inq-show-code">提出コードを表示</Btn>}
                <div className="spacer" />
                {mine.length > 0 && cur.status === 'approved' && <Btn size="small" onClick={create}>べつの案を考える</Btn>}
              </div>
              {code && (
                <div className="card" style={{ padding: 8 }}>
                  <b>提出コード（先生に見せよう）</b>
                  <textarea readOnly className="inq-code" value={code} data-testid="inq-code" onFocus={(e) => e.currentTarget.select()} />
                  <div className="muted" style={{ fontSize: 12 }}>このゲームはインターネットに送りません。コードは先生の確認ツールで読みこみます。</div>
                </div>
              )}
              <div className="card" style={{ padding: 8 }}>
                <b>先生の評価コードを入れる</b>
                <textarea className="inq-code" value={evalText} onChange={(e) => setEvalText(e.target.value)} placeholder="MWE1. から始まるコード" data-testid="inq-eval" />
                <Btn size="small" onClick={readEval} disabled={!evalText.trim()} testId="inq-eval-read">読みこむ</Btn>
              </div>
            </div>
          )}
          {msg && <div className="panel" style={{ padding: 8, fontWeight: 800 }} data-testid="inq-msg">{msg}</div>}
          {s.inquiry.evaluations.length > 0 && (
            <div className="card" style={{ padding: 8 }} data-testid="inq-history">
              <b>記録</b>
              <ul className="dc-ul">{s.inquiry.evaluations.slice().reverse().map((e) => <li key={`${e.evaluationId}-${e.evalVersion}`}>{new Date(e.at).toLocaleDateString('ja-JP')}　{e.status === 'approved' ? `確定 ${e.total}点（${e.delta >= 0 ? '+' : ''}${e.delta}）` : 'なおしてもう一度'}{e.comment ? `　「${e.comment}」` : ''}</li>)}</ul>
            </div>
          )}
          <div style={{ marginTop: 8 }}>
            <button type="button" className="pb-tool" onClick={() => setShowKey((v) => !v)} data-testid="inq-key-toggle">先生用：確認キーの登録（試作）</button>
            {showKey && (
              <div className="card" style={{ padding: 8, marginTop: 4 }}>
                <div className="muted" style={{ fontSize: 12 }}>先生の確認ツールに表示される「MWK1.」のコードを、先生が入力します。試作版のため、正式な先生の認証ではありません。登録ずみ：{s.inquiry.teacherKeys.map((k) => k.keyId).join('、') || 'なし'}</div>
                <textarea className="inq-code" value={keyText} onChange={(e) => setKeyText(e.target.value)} data-testid="inq-key" />
                <Btn size="small" onClick={addKey} disabled={!keyText.trim()} testId="inq-key-add">登録</Btn>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
