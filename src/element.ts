import { JSX_ELEMENT_TYPE, type JSXChild, type JSXElement } from './types.js';

export function createElement<P extends object>(
  type: string | symbol,
  props: P = {} as P,
  children?: JSXChild,
): JSXElement<P> {
  return {
    $$typeof: JSX_ELEMENT_TYPE,
    type,
    props: children === undefined ? props : { ...props, children },
  };
}

export function isJSXElement(value: unknown): value is JSXElement {
  return Boolean(
    value &&
    typeof value === 'object' &&
    (value as JSXElement).$$typeof === JSX_ELEMENT_TYPE,
  );
}
