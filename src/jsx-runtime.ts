import { createElement } from './element.js';
import { JSX_FRAGMENT_TYPE } from './types.js';

export const Fragment = JSX_FRAGMENT_TYPE;

export function jsx(type: any, props: any, key?: string) {
  void key;
  return resolve(type, props);
}

export function jsxs(type: any, props: any, key?: string) {
  void key;
  return resolve(type, props);
}

function resolve(type: any, props: any) {
  if (typeof type === 'function') {
    return type(props ?? {});
  }

  return createElement(type, props ?? {});
}

export namespace JSX {
  export type Element = ReturnType<typeof jsx>;
  export interface ElementChildrenAttribute {
    children: {};
  }
  export interface IntrinsicElements {
    [elemName: string]: any;
  }
}
