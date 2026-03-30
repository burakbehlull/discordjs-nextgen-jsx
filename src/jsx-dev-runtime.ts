import { jsx } from './jsx-runtime.js';
export { Fragment, jsx, jsxs } from './jsx-runtime.js';

export function jsxDEV(type: any, props: any, key?: string) {
  return jsx(type, props, key);
}
