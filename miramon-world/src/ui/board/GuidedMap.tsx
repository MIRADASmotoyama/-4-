// "1問ずつ" strip above the cause map (stages 1-3; folded at first on stage 3) (see core/rules/guided.ts).
import { useMemo, useState } from 'react';
import type { BoardDef } from '../../content/boards/types';
import type { BoardState } from '../../core/rules/board';
import { guidedDone, guidedQuestions, type GuidedQuestion } from '../../core/rules/guided';
import { Icon } from '../components/Icon';
import { sfx } from '../../core/audio';

export function GuidedMap({ def, st, clues, onCorrect, say }: { def: BoardDef; st: BoardState; clues: string[]; onCorrect: (q: GuidedQuestion) => void; say: (t: string, tone?: 'info' | 'good' | 'warn') => void }) {
  const qs = useMemo(() => guidedQuestions(def), [def]);
  const done = guidedDone(def, st.edges);
  // stage 3 (free) starts folded: the player thinks first, the questions are there as help
  const [open, setOpen] = useState(def.difficulty !== 'free');
  const [skipped, setSkipped] = useState<string[]>([]);
  const [wrong, setWrong] = useState<string | null>(null);
  const title = (id: string) => def.cards.find((c) => c.id === id)?.title ?? id;
  const isOpen = (id: string) => { const c = def.cards.find((x) => x.id === id); return !!c && (c.requires.length === 0 || c.requires.some((r) => clues.includes(r))); };
  const left = qs.filter((q) => !done[q.chainId]);
  const q = left.find((x) => !skipped.includes(x.chainId)) ?? left[0];
  const n = qs.length - left.length;
  if (!open) {
    return (
      <div className="pb-guide mini" data-testid="guide">
        <Icon name="hint" size={20} /><b>1問ずつモード</b><span className="muted">{n}/{qs.length}問</span>
        <button type="button" className="pb-tool" onClick={() => setOpen(true)} data-testid="guide-open">ひらく</button>
      </div>
    );
  }
  return (
    <div className="pb-guide" data-testid="guide">
      <div className="gq-head">
        <span className="gq-badge">1問ずつ</span>
        <b>{q ? `しつもん ${n + 1}/${qs.length}：${q.label}` : `全部のつながりが見えたよ！（${qs.length}/${qs.length}）`}</b>
        <span className="muted" style={{ fontSize: 13 }}>カードを2つタップして自分でつないでもOK</span>
        <button type="button" className="pb-tool" onClick={() => setOpen(false)} data-testid="guide-close" style={{ marginLeft: 'auto' }}>たたむ</button>
      </div>
      {q && (q.steps.every(isOpen) ? (
        <div className="gq-body">
          <span className="gq-card">{title(q.before)}</span><span className="gq-arrow">→</span>
          <span className="gq-card blank">？</span>
          {q.after && <><span className="gq-arrow">→</span><span className="gq-card">{title(q.after)}</span></>}
          <span className="gq-sep" />
          {q.choices.map((c) => (
            <button key={c} type="button" className={`gq-choice ${wrong === c ? 'ng' : ''}`} data-testid={`gq-${c}`} onClick={() => {
              if (c === q.answer) { setWrong(null); sfx('ok'); onCorrect(q); say(`そのとおり！ ${q.why} ボードに矢印を足したよ。`, 'good'); }
              else { setWrong(c); sfx('ng'); const mis = def.misconceptions.find((m) => m.from === q.before && m.to === c); say(mis?.hint ?? `「${title(c)}」は、「${title(q.before)}」とは別のつながりみたい。「${title(q.before)}」が起きると、次に何が困るかな？`, 'warn'); }
            }}>{title(c)}</button>
          ))}
        </div>
      ) : (
        <div className="gq-body">
          <span className="muted">このつながりは、まだ手がかりが足りないよ。聞き込みや調査を続けよう。</span>
          <button type="button" className="pb-tool" onClick={() => setSkipped((s) => [...s, q.chainId])}>つぎの問題へ</button>
        </div>
      ))}
    </div>
  );
}
