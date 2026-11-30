import { useEffect, useRef, useState } from 'react';
import { Btn, CloseBtn, useGame } from '../components/common';
import { Icon } from '../components/Icon';
import { S1_ENV, S1_NODES, S1_REQUIRED_LINKS, linkKey, validateLink } from '../../content/board';
import { closeOverlay, startDialogue, toast } from '../../core/engine';
import { CLUE_MAP, KIND_LABEL } from '../../content/clues';
import { sfx } from '../../core/audio';
import { store } from '../../core/store';

const COL_FX = [0.13, 0.385, 0.635, 0.87];

export function BoardScreen() {
  const g = useGame();
  const s = g.save;
  const done = !!s.flags['s1.board'];
  const [links, setLinks] = useState<string[]>(done ? S1_REQUIRED_LINKS.map(([a, b]) => linkKey(a, b)) : ((s.flags['s1.links'] as string) || '').split(',').filter(Boolean));
  const [envPlaced, setEnvPlaced] = useState<boolean>(done || !!s.flags['s1.env']);
  const [sel, setSel] = useState<string | null>(null);
  const [wrong, setWrong] = useState<string | null>(null);
  const [msg, setMsg] = useState('原因のカードをタップしてから、その結果のカードをタップすると、矢印でつながるよ。');
  const [miss, setMiss] = useState(0);
  const boardRef = useRef<HTMLDivElement>(null);
  const [bs, setBs] = useState({ w: 1232, h: 520 });
  useEffect(() => {
    const el = boardRef.current;
    if (!el) return;
    const ro = new ResizeObserver(() => setBs({ w: el.clientWidth, h: el.clientHeight }));
    ro.observe(el);
    setBs({ w: el.clientWidth, h: el.clientHeight });
    return () => ro.disconnect();
  }, []);
  const COL_X = COL_FX.map((f) => f * bs.w);
  // card centers live between the column titles and the constraint zone at the bottom
  const ROW_Y = (r: number) => 95 + (r / 2) * Math.max(160, bs.h - 158 - 95);
  const unlocked = (req: string[]) => req.length === 0 || req.some((r) => s.clues.includes(r));
  const persist = (l: string[], env: boolean) => store.setSave((sv) => { sv.flags['s1.links'] = l.join(','); sv.flags['s1.env'] = env; });

  const tapNode = (id: string, ok: boolean) => {
    if (done) return;
    if (!ok) { setMsg('この カードは、まだ手がかりが足りなくて使えない。住民の話を聞いたり、現地を調べたりしよう。'); sfx('ng'); return; }
    if (id === 'env') { setSel('env'); setMsg('「環境を守る」は原因ではなく、解決策を選ぶときの条件。下の「解決策の条件」わくに置こう。'); return; }
    if (!sel || sel === 'env') { setSel(id); sfx('click'); return; }
    if (sel === id) { setSel(null); return; }
    const k = linkKey(sel, id);
    if (links.includes(k)) { const nl = links.filter((x) => x !== k); setLinks(nl); persist(nl, envPlaced); setSel(null); return; }
    const v = validateLink(sel, id);
    if (v.ok) {
      const nl = [...links, k];
      setLinks(nl);
      persist(nl, envPlaced);
      sfx('ok');
      setMsg('つながった！ ほかの原因と結果もつないでみよう。');
    } else {
      setMiss((m) => m + 1);
      setWrong(id);
      setTimeout(() => setWrong(null), 400);
      sfx('ng');
      setMsg(miss >= 2 ? `ミラ博士：${v.hint}（ヒント：左から右へ「原因→影響→結果→その先」）` : `ミラ博士：${v.hint}`);
    }
    setSel(null);
  };
  const placeEnv = () => {
    if (sel !== 'env') { setMsg('「環境を守る」カードを選んでから、ここをタップしよう。'); return; }
    setEnvPlaced(true);
    persist(links, true);
    setSel(null);
    sfx('ok');
    setMsg('そのとおり！ 食料を増やすときも、自然を守るという条件を忘れないようにしよう。');
  };
  const required = S1_REQUIRED_LINKS.map(([a, b]) => linkKey(a, b));
  const doneCount = required.filter((r) => links.includes(r)).length;
  const complete = doneCount === required.length && envPlaced;
  const finish = () => {
    if (!complete) { toast('まだつながっていない所があるよ'); return; }
    closeOverlay();
    startDialogue('s1_board_done');
  };
  const missingClues = S1_NODES.filter((n) => !unlocked(n.requires)).map((n) => n.title).concat(unlocked(S1_ENV.requires) ? [] : [S1_ENV.title]);
  const pos = (id: string) => {
    const n = S1_NODES.find((x) => x.id === id)!;
    return { x: COL_X[n.col], y: ROW_Y(n.row) };
  };
  return (
    <div className="screen" style={{ background: 'linear-gradient(180deg,#6a8fd8,#2a5bd7)' }} data-testid="board">
      <div className="sheet">
        <div className="sheet-head">
          <span className="panel-title"><Icon name="chart" size={30} />課題解決ボード：グリーンランドの食料不足</span>
          <div className="chip" style={{ fontSize: 18 }}>つながり {doneCount}/{required.length}　条件 {envPlaced ? '1/1' : '0/1'}</div>
        </div>
        <CloseBtn onClick={closeOverlay} />
        <div className="board" ref={boardRef}>
          {['原因', '影響', '結果', 'その先（予想もふくむ）'].map((t, i) => <div key={t} className="board-col-title" style={{ left: COL_X[i] }}>{t}</div>)}
          <svg width="100%" height="100%" style={{ position: 'absolute', inset: 0, pointerEvents: 'none' }}>
            <defs><marker id="arrow" markerWidth="10" markerHeight="10" refX="8" refY="5" orient="auto"><path d="M0 0 L10 5 L0 10 Z" fill="#1d2b53" /></marker></defs>
            {links.map((k) => {
              const [a, b] = k.split('>');
              const p = pos(a), q = pos(b);
              return <line key={k} x1={p.x + 105} y1={p.y} x2={q.x - 112} y2={q.y} stroke="#1d2b53" strokeWidth="6" markerEnd="url(#arrow)" />;
            })}
          </svg>
          {S1_NODES.map((n) => {
            const ok = unlocked(n.requires);
            const p = pos(n.id);
            const tagLabel = n.tag === 'effect' ? '影響' : KIND_LABEL[n.tag as 'fact'];
            return (
              <div key={n.id} data-testid={`bnode-${n.id}`} className={`bcard ${ok ? '' : 'locked'} ${sel === n.id ? 'sel' : ''} ${wrong === n.id ? 'wrong' : ''}`} style={{ left: p.x, top: p.y }} onClick={() => tapNode(n.id, ok)}>
                <div className="t">{ok ? n.title : '？？？'}<span className={`chip tag-${n.tag === 'effect' ? 'data' : n.tag}`} style={{ fontSize: 12, marginLeft: 'auto' }}>{ok ? tagLabel : 'みつけていない'}</span></div>
                <div style={{ fontSize: 14 }}>{ok ? n.text : '手がかりカードを集めると使えるよ'}</div>
              </div>
            );
          })}
          <div data-testid="bnode-env" className={`bcard ${unlocked(S1_ENV.requires) ? '' : 'locked'} ${sel === 'env' ? 'sel' : ''}`} style={{ left: COL_X[0], top: bs.h - 62, display: envPlaced ? 'none' : 'block' }} onClick={() => tapNode('env', unlocked(S1_ENV.requires))}>
            <div className="t">{unlocked(S1_ENV.requires) ? S1_ENV.title : '？？？'}<span className="chip tag-constraint" style={{ fontSize: 12, marginLeft: 'auto' }}>条件</span></div>
            <div style={{ fontSize: 14 }}>{unlocked(S1_ENV.requires) ? S1_ENV.text : '森の研究者に話を聞こう'}</div>
          </div>
          <div data-testid="env-zone" onClick={placeEnv} style={{ position: 'absolute', left: COL_X[0] + 130, right: 20, bottom: 14, height: 84, border: '4px dashed #1d2b53', borderRadius: 18, background: envPlaced ? '#f0e4ff' : 'rgba(255,255,255,0.5)', display: 'flex', alignItems: 'center', gap: 12, padding: '0 16px', fontWeight: 900, fontSize: 19, cursor: 'pointer' }}>
            <Icon name="tree" size={40} />解決策の条件：{envPlaced ? '「環境を守る」— 環境指標80以上を保つ！' : 'ここにカードを置こう'}
          </div>
        </div>
        <div className="row" style={{ marginTop: 12 }}>
          <div className="panel" style={{ flex: 1, padding: 12, fontSize: 18, fontWeight: 800, display: 'flex', alignItems: 'center', gap: 12 }}>
            <img src="assets/chars/dr_mira.webp" alt="" style={{ height: 70 }} />{msg}
            {missingClues.length > 0 && <span className="muted" style={{ fontSize: 15 }}>（まだ使えないカード：{missingClues.join('・')}）</span>}
          </div>
          <Btn variant="gold" size="big" disabled={!complete || done} onClick={finish} testId="btn-board-done">{done ? '完成ずみ' : 'ボード完成！'}</Btn>
        </div>
      </div>
      <span style={{ display: 'none' }}>{Object.keys(CLUE_MAP).length}</span>
    </div>
  );
}
