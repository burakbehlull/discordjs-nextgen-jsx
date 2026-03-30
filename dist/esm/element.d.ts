import { type JSXChild, type JSXElement } from './types.js';
export declare function createElement<P extends object>(type: string | symbol, props?: P, children?: JSXChild): JSXElement<P>;
export declare function isJSXElement(value: unknown): value is JSXElement;
//# sourceMappingURL=element.d.ts.map