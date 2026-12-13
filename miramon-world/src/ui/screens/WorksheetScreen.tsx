// 2026-12-07 授業ワークシート（ゲーム内版）。紙のワークシート（体験授業「タイムトラベラー投資家！」）と同じ6つの欄。
// ①旅の記録・②旅の結果は事前学習（ミラモン投資タイムトラベル）の結果から自動で入る。③〜⑥は自分で書く（学習記録 write:ws.* に保存）。
// 書いた内容はこの端末のセーブデータにだけ残る。インターネットには送信しない（印刷か、この端末に HTML で保存して先生に渡す）。
import { useState } from 'react';
import { Btn, CloseBtn, Panel, useGame } from '../components/common';
import { WriteBox } from '../components/Quiz';
import { BizIcon } from './InvestScreen';
import { PrelearnSim, allocText } from './PrelearnScreen';
import { closeOverlay } from '../../core/engine';
import { store } from '../../core/store';
import { sfx } from '../../core/audio';
import { pickBusiness, v4r, type TripRow } from '../../core/v4';
import { MODELS, MODEL_MAP } from '../../core/rules/invest';
import { PL_START } from '../../content/prelearn';

export const WS_STAGE = 'lesson';
export const WS_PROMPTS = {
  notice: '③ 気づいたこと：同じ時代でも、事業によって結果がちがったのはなぜ？',
  what: '④-1 その事業は、何をしている事業？',
  future: '④-2 その事業は、どんな未来をつくる？',
  reason: '⑤ ★理由：「〜な未来がくるから、この事業が〜だと思ったから」',
  friend: '⑥ 友だちの考えで「なるほど」と思ったこと',
} as const;
export type WsKey = keyof typeof WS_PROMPTS;
const fmt = (n: number) => n.toLocaleString();

/** ふえた / へった / かわらない for the trip result. */
export function tripResult(trip: TripRow[]): { start: number; end: number; label: 'ふえた' | 'へった' | 'かわらない' } | null {
  if (!trip.length) return null;
  const end = trip[trip.length - 1].after;
  return { start: PL_START, end, label: end > PL_START ? 'ふえた' : end < PL_START ? 'へった' : 'かわらない' };
}

/** Plain-HTML copy of the sheet (print / save on this device). */
export function worksheetHtml(): string {
  const s = store.get().save;
  const v = v4r(s);
  const w = v.worksheet ?? { trip: [], pick: '', at: 0 };
  const esc = (t: string) => t.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]!);
  const txt = (k: WsKey) => esc(v.log[`write:ws.${k}`]?.writtenText || '（まだ書いていない）');
  const r = tripResult(w.trip);
  const rows = w.trip.map((t) => `<tr><td>${esc(t.era)}</td><td>${allocText(t.a, t.b, t.s)}</td><td>${fmt(t.before)} → ${fmt(t.after)}</td></tr>`).join('');
  return `<!doctype html><html lang="ja"><meta charset="utf-8"><title>授業ワークシート</title><body style="font-family:sans-serif;max-width:800px;margin:auto;line-height:1.6">`
    + `<h1>ミラモン投資タイムトラベル 授業ワークシート</h1><p>なまえ（ニックネーム）：${esc(s.player.name)}　日付：${new Date().toLocaleDateString('ja-JP')}</p>`
    + `<h2>① 旅の記録</h2>${rows ? `<table border="1" cellpadding="6" style="border-collapse:collapse">${rows}</table>` : '<p>（まだ旅をしていない）</p>'}`
    + `<h2>② 旅の結果</h2><p>${r ? `はじめ ${fmt(r.start)} → おわり ${fmt(r.end)}（${r.label}）` : '（まだ旅をしていない）'}</p>`
    + `<h2>${esc(WS_PROMPTS.notice)}</h2><p>${txt('notice')}</p>`
    + `<h2>④ 応援したいミラモンの事業</h2><p>${esc(MODEL_MAP[w.pick]?.name ?? '（まだ選んでいない）')}</p>`
    + `<p><b>${esc(WS_PROMPTS.what)}</b><br>${txt('what')}</p><p><b>${esc(WS_PROMPTS.future)}</b><br>${txt('future')}</p>`
    + `<h2>${esc(WS_PROMPTS.reason)}</h2><p>${txt('reason')}</p>`
    + `<h2>${esc(WS_PROMPTS.friend)}</h2><p>${txt('friend')}</p>`
    + `<p style="font-size:12px">本物のお金は使いません。結果に正解はありません。ミラモンの事業はすべて架空（学習用）です。この端末で作成し、外部には送信していません。</p></body></html>`;
}

export function WorksheetScreen() {
  const g = useGame();
  const s = g.save;
  const v = v4r(s);
  const w = v.worksheet ?? { trip: [], pick: '', at: 0 };
  const [sim, setSim] = useState(false);
  const r = tripResult(w.trip);
  const pick = (id: string) => { sfx('click'); store.setSave((sv) => pickBusiness(sv, w.pick === id ? '' : id)); };
  const download = () => {
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([worksheetHtml()], { type: 'text/html' }));
    a.download = 'miramon_worksheet.html';
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  };
  const html = worksheetHtml();
  return (
    <div className="screen" style={{ background: 'linear-gradient(#bfe6ff, #fff8e7)' }} data-testid="worksheet">
      <div style={{ position: 'absolute', top: 12, right: 14, zIndex: 5 }}><CloseBtn onClick={sim ? () => setSim(false) : closeOverlay} label={sim ? 'ワークシートへ' : 'とじる'} /></div>
      <Panel className="pl-panel ws-panel pop">
        {sim ? (
          <PrelearnSim onDone={() => setSim(false)} stage={WS_STAGE} />
        ) : (
          <div className="ws">
            <div className="row ws-head">
              <span className="ribbon" style={{ fontSize: 20 }}>授業ワークシート：ミラモン投資タイムトラベル</span>
              <span className="chip" data-testid="ws-name">なまえ：{s.player.name}</span>
            </div>
            <div className="ws-sec">
              <h3>① 旅の記録（事前学習の結果が自動で入るよ）</h3>
              {w.trip.length ? (
                <table className="pl-table" data-testid="ws-trip"><tbody>
                  {w.trip.map((t, i) => <tr key={i}><td>{t.era}</td><td>{allocText(t.a, t.b, t.s)}</td><td>{fmt(t.before)} → {fmt(t.after)}</td></tr>)}
                </tbody></table>
              ) : <div className="muted" data-testid="ws-trip-empty" style={{ fontWeight: 800 }}>まだ旅をしていないよ。下のボタンで事前学習をはじめよう。</div>}
              <div className="row">
                <Btn variant={w.trip.length ? undefined : 'gold'} icon="play" onClick={() => { sfx('click'); setSim(true); }} testId="ws-prelearn">{w.trip.length ? 'もう一度旅をする' : '事前学習をはじめる'}</Btn>
                <span className="muted" style={{ fontWeight: 800 }}>練習用マネーだけを使うよ。本物の「投資用のお金」は動かない。</span>
              </div>
            </div>
            <div className="ws-sec">
              <h3>② 旅の結果</h3>
              <div className="pl-total" data-testid="ws-result">{r ? <>はじめ {fmt(r.start)} → おわり <b className={r.label === 'へった' ? 'down' : 'up'}>{fmt(r.end)}</b>（{r.label}）</> : 'はじめ 3,000 → おわり ？'}</div>
            </div>
            <div className="ws-sec"><WriteBox eventId="write:ws.notice" stage={WS_STAGE} prompt={WS_PROMPTS.notice} /></div>
            <div className="ws-sec">
              <h3>④ 応援したいミラモンの事業を1つえらぼう（すべて架空の事業）</h3>
              <div className="ws-biz">
                {MODELS.map((m) => (
                  <button key={m.id} type="button" className={`ws-biz-btn${w.pick === m.id ? ' on' : ''}`} onClick={() => pick(m.id)} data-testid={`ws-pick-${m.id}`} aria-pressed={w.pick === m.id}>
                    <BizIcon id={m.id} size={52} /><span>{m.name}</span>
                  </button>
                ))}
              </div>
              {w.pick && <div className="news" data-testid="ws-picked"><b>{MODEL_MAP[w.pick]?.name}</b>：{MODEL_MAP[w.pick]?.description}</div>}
              <WriteBox eventId="write:ws.what" stage={WS_STAGE} prompt={WS_PROMPTS.what} compact />
              <WriteBox eventId="write:ws.future" stage={WS_STAGE} prompt={WS_PROMPTS.future} compact />
            </div>
            <div className="ws-sec ws-star">
              <div className="muted" style={{ fontWeight: 900 }}>いちばん大切！ 正解はないよ</div>
              <WriteBox eventId="write:ws.reason" stage={WS_STAGE} prompt={WS_PROMPTS.reason} />
            </div>
            <div className="ws-sec"><WriteBox eventId="write:ws.friend" stage={WS_STAGE} prompt={WS_PROMPTS.friend} compact /></div>
            <div className="row" style={{ gap: 8, flexWrap: 'wrap' }}>
              <Btn icon="poster" onClick={() => window.print()} testId="ws-print">印刷する</Btn>
              <Btn icon="save" onClick={download} testId="ws-download">この端末に保存（HTML）</Btn>
              <span className="muted" style={{ fontWeight: 800 }}>書いたら「保存」をおしてね。本物のお金は使いません。結果に正解はありません。インターネットには送信しません。</span>
            </div>
            <div className="print-area ws-print" data-testid="ws-print-copy" dangerouslySetInnerHTML={{ __html: html.replace(/^.*<body[^>]*>/s, '').replace('</body></html>', '') }} />
          </div>
        )}
      </Panel>
    </div>
  );
}
