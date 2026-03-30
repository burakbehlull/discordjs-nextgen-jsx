import { JSX_ELEMENT_TYPE } from './types.js';
export function createElement(type, props = {}, children) {
    return {
        $$typeof: JSX_ELEMENT_TYPE,
        type,
        props: children === undefined ? props : { ...props, children },
    };
}
export function isJSXElement(value) {
    return Boolean(value &&
        typeof value === 'object' &&
        value.$$typeof === JSX_ELEMENT_TYPE);
}
//# sourceMappingURL=element.js.map