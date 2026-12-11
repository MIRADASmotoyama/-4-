// v6: dev variant of the furigana JSX runtime (vite dev server).
import { Fragment, jsxDEV as rdev } from 'react/jsx-dev-runtime';
import { rubyProps } from './convert';
export { Fragment };
export function jsxDEV(type: any, props: any, key: any, isStatic: boolean, source?: any, self?: any) { return (rdev as any)(type, rubyProps(type, props), key, isStatic, source, self); }
