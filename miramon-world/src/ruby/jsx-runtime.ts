// v6: React JSX runtime with automatic furigana (vite.config.ts: jsxImportSource '@mw/ruby').
import { Fragment, jsx as rjsx, jsxs as rjsxs } from 'react/jsx-runtime';
import { rubyProps } from './convert';
export { Fragment };
export function jsx(type: any, props: any, key?: any) { return rjsx(type, rubyProps(type, props), key); }
export function jsxs(type: any, props: any, key?: any) { return rjsxs(type, rubyProps(type, props), key); }
