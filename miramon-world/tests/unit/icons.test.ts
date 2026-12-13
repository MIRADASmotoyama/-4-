// Every UI icon renders to SVG. With ICON_SHEET=<file> it also writes an HTML reference sheet for the ChatGPT hand-off.
import { describe, it, expect } from 'vitest';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { writeFileSync } from 'node:fs';
import { Icon, ICON_NAMES } from '../../src/ui/components/Icon';

describe('UI icons', () => {
  it('every icon renders an svg', () => {
    expect(ICON_NAMES.length).toBeGreaterThan(40);
    const cells = ICON_NAMES.map((n) => {
      const svg = renderToStaticMarkup(createElement(Icon, { name: n, size: 96 }));
      expect(svg).toContain('<svg');
      return `<div class="c">${svg}<div>${n}</div></div>`;
    });
    if (process.env.ICON_SHEET) {
      writeFileSync(process.env.ICON_SHEET, `<!doctype html><meta charset="utf-8"><style>body{margin:0;padding:16px;font:700 14px sans-serif;color:#1d2b53;background:#fff8e7;width:1520px}h1{font-size:26px;margin:0 0 10px}.g{display:grid;grid-template-columns:repeat(10,1fr);gap:8px}.c{background:#fff;border:3px solid #1d2b53;border-radius:14px;text-align:center;padding:6px}</style><h1>MIRAMON WORLD — UIアイコン一覧（SVG・コードで描画：src/ui/components/Icon.tsx）</h1><div class="g">${cells.join('')}</div>`);
    }
  });
});
