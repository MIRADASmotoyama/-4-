// v6: converts string children of host elements into <ruby> furigana (see segment.ts). Shared by both JSX runtimes.
import { Fragment, jsx as rjsx, jsxs as rjsxs } from 'react/jsx-runtime';
import type { ReactNode } from 'react';
import { hasKanji, segment } from './segment';

// The reading is CSS-generated (ruby[data-r]::after { content: attr(data-r) }, no <rt> element: an absolutely
// positioned rt is blockified, which put line breaks into innerText / copy & paste): the DOM text of every label stays exactly the
// same as without furigana (screen readers, copy & paste and E2E text matching read only the base text).
/** Elements whose text must stay plain: ruby parts, form/SVG text (SVG text gets furigana through an HTML overlay). */
const SKIP = new Set(['ruby', 'rt', 'rp', 'option', 'optgroup', 'textarea', 'title', 'style', 'script', 'text', 'tspan', 'textPath', 'desc', 'code', 'pre']);
const cache = new Map<string, ReactNode>();

function rubyOf(s: string): ReactNode {
  let r = cache.get(s);
  if (r !== undefined) return r;
  const segs = segment(s);
  if (segs.length === 1 && typeof segs[0] === 'string') r = s;
  // one inline span per text run: inside a flex row the whole run stays one item (no gaps between the words)
  else r = rjsxs('span', { className: 'rb', children: segs.map((g, i) => (typeof g === 'string' ? g : rjsx('ruby', { 'data-r': g[1], children: g[0] }, i))) });
  if (cache.size > 6000) cache.clear();
  cache.set(s, r);
  return r;
}

function conv(c: unknown, keyed: boolean, i: number): unknown {
  if (typeof c === 'string') {
    if (!hasKanji(c)) return c;
    const r = rubyOf(c);
    if (typeof r === 'string' || !keyed) return r;
    return rjsx(Fragment, { children: r }, `ruby${i}`);
  }
  if (Array.isArray(c)) return merge(c).map((x, j) => conv(x, true, j));
  return c;
}

/** Adjacent strings/numbers render as one text run in React; merge them so a run like 「電気」{3}「個」 converts as one. */
function merge(arr: unknown[]): unknown[] {
  if (!arr.some((x, i) => i > 0 && isText(x) && isText(arr[i - 1]))) return arr;
  // the merged-away slots become null so every other child keeps its index (no remounts when a part is conditional)
  const out: unknown[] = [];
  let run = -1;
  for (const x of arr) {
    if (isText(x) && run >= 0) { out[run] = String(out[run]) + String(x); out.push(null); continue; }
    run = isText(x) ? out.length : -1;
    out.push(isText(x) ? String(x) : x);
  }
  return out;
}
const isText = (x: unknown) => typeof x === 'string' || (typeof x === 'number' && Number.isFinite(x));

// Accessible names: Chromium puts a space around every absolutely-positioned reading, so a button 「買って装備する」 with
// furigana would be announced as 「買 って 装備 する」. Buttons, links and tabs whose label got furigana therefore carry
// aria-label = the plain label text (the readings are not part of it). An explicit aria-label always wins.
const NAMED = new Set(['button', 'tab', 'link', 'menuitem', 'option', 'checkbox', 'radio', 'switch']);
interface Plain { text: string; ruby: boolean }
function plainOf(c: unknown, out: Plain) {
  if (c == null || typeof c === 'boolean') return;
  if (typeof c === 'string' || typeof c === 'number') { out.text += String(c); return; }
  if (Array.isArray(c)) { for (const x of c) plainOf(x, out); return; }
  if (typeof c === 'object' && c && 'props' in c) {
    const el = c as { type: unknown; props: Record<string, unknown> };
    if (el.type === 'ruby') out.ruby = true;
    if (el.type === 'rt' || el.props['aria-hidden'] === true || el.props['aria-hidden'] === 'true') return;
    plainOf(el.props.children, out); // components without children (icons, images) add no text
  }
}

export function rubyProps(type: unknown, props: Record<string, unknown> | null | undefined): Record<string, unknown> | null | undefined {
  if (!props || props.children == null) return props;
  if (typeof type === 'string') {
    if (SKIP.has(type) || props['data-noruby'] !== undefined || props.dangerouslySetInnerHTML) return props;
  } else if (type !== Fragment) return props;
  const ch = props.children;
  const named = typeof type === 'string' && props['aria-label'] === undefined && props['aria-labelledby'] === undefined
    && (type === 'button' || (type === 'a' && props.href !== undefined) || NAMED.has(String(props.role)));
  if (typeof ch !== 'string' && !Array.isArray(ch)) {
    if (!named) return props;
    const pl: Plain = { text: '', ruby: false };
    plainOf(ch, pl);
    return pl.ruby ? { ...props, 'aria-label': pl.text.replace(/\s+/g, ' ').trim() } : props;
  }
  const children = conv(ch, false, 0);
  if (!named) return { ...props, children };
  const pl: Plain = { text: '', ruby: false };
  plainOf(children, pl);
  return pl.ruby ? { ...props, children, 'aria-label': pl.text.replace(/\s+/g, ' ').trim() } : { ...props, children };
}
