import { autoMarkup } from '../../ruby/segment';
import type React from 'react';
import { useEffect, useRef, useState } from 'react';
import { useGame, RubyText, Btn, HeroImg, MonImg } from './common';
import { DIALOGUES } from '../../content/dialogues';
import { CHARACTERS } from '../../content/npcs';
import { MONSTER_MAP } from '../../content/monsters';
import { advanceDialogue, chooseDialogue, substitute } from '../../core/engine';
import type { MonsterId } from '../../core/types';

const SPEED = { slow: 45, normal: 24, fast: 8 };

/** Visual-novel style dialogue with large character art (like the reference "出会い/クエスト" screens). */
export function DialogueBox() {
  const g = useGame();
  const dlgState = g.ui.dialogue;
  const dlg = dlgState ? DIALOGUES[dlgState.id] : undefined;
  const line = dlg?.lines[dlgState!.index];
  const full = line ? autoMarkup(substitute(line.t)) : '';
  const [shown, setShown] = useState(0);
  const timer = useRef<number | null>(null);
  const plainLen = full.replace(/\{([^|}]+)\|([^}]+)\}/g, '$1').length;

  useEffect(() => {
    setShown(0);
    if (!line) return;
    const sp = g.settings.reduceMotion ? 0 : SPEED[g.settings.textSpeed];
    if (sp === 0) { setShown(9999); return; }
    let n = 0;
    timer.current = window.setInterval(() => {
      n += 1;
      setShown(n);
      if (n >= plainLen) { window.clearInterval(timer.current!); }
    }, sp);
    return () => { if (timer.current) window.clearInterval(timer.current); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [dlgState?.id, dlgState?.index]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (!line) return;
      if (['Space', 'Enter', 'KeyZ', 'KeyE'].includes(e.code)) {
        e.preventDefault();
        click();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  });

  if (!dlg || !line) return null;
  const done = shown >= plainLen;
  const click = () => {
    if (!done) { setShown(9999); return; }
    advanceDialogue();
  };
  const isLast = dlgState!.index === dlg.lines.length - 1;

  // speaker resolution
  const s = line.s;
  let name = '';
  let portrait: React.ReactElement | null = null;
  let side: 'left' | 'right' = 'right';
  if (s === 'player') {
    name = g.save.player.name;
    side = 'left';
    portrait = <HeroImg p={g.save.player} style={{ height: 470 }} />;
  } else if (s === 'partner') {
    const pid = g.save.partner as MonsterId | null;
    name = pid ? MONSTER_MAP[pid].name : '';
    side = 'left';
    if (pid) portrait = <MonImg id={pid} style={{ height: 300 }} />;
  } else if (s && CHARACTERS[s]) {
    const c = CHARACTERS[s];
    name = c.name;
    portrait = <img src={c.portrait} alt="" style={{ height: 520 }} />;
  } else if (s && MONSTER_MAP[s as MonsterId]) {
    name = MONSTER_MAP[s as MonsterId].name;
    portrait = <MonImg id={s as MonsterId} style={{ height: 300 }} />;
  }

  // typewriter on markup: reveal progressively (count plain characters)
  const visible = done ? full : revealMarkup(full, shown);

  return (
    <>
      {portrait && <div key={s ?? 'n'} className={`portrait ${side}`}>{portrait}</div>}
      <div className="dialogue" data-testid="dialogue">
        <div className="box" onClick={click} role="button" aria-label="次へ">
          {name && <div className="name">{name}</div>}
          <RubyText text={visible} />
          {done && !(isLast && dlg.choices) && <div className="next" />}
        </div>
        {done && isLast && dlg.choices && (
          <div className="choices">
            {dlg.choices.map((c, i) => (
              <Btn key={i} variant={i === 0 ? 'gold' : undefined} onClick={() => chooseDialogue(i)} testId={`choice-${i}`}>{c.label}</Btn>
            ))}
          </div>
        )}
      </div>
    </>
  );
}

function revealMarkup(text: string, n: number): string {
  let out = '';
  let count = 0;
  const re = /\{([^|}]+)\|([^}]+)\}/g;
  let last = 0;
  let m: RegExpExecArray | null;
  while ((m = re.exec(text))) {
    const before = text.slice(last, m.index);
    if (count + before.length >= n) return out + before.slice(0, n - count);
    out += before;
    count += before.length;
    if (count + m[1].length > n) return out + m[1].slice(0, n - count);
    out += m[0];
    count += m[1].length;
    last = m.index + m[0].length;
  }
  const rest = text.slice(last);
  return out + rest.slice(0, Math.max(0, n - count));
}
