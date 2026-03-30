import { createElement } from './element.js';
import { JSX_FRAGMENT_TYPE } from './types.js';
export const Fragment = JSX_FRAGMENT_TYPE;
export function jsx(type, props, key) {
    void key;
    return resolve(type, props);
}
export function jsxs(type, props, key) {
    void key;
    return resolve(type, props);
}
function resolve(type, props) {
    if (typeof type === 'function') {
        return type(props ?? {});
    }
    return createElement(type, props ?? {});
}
//# sourceMappingURL=jsx-runtime.js.map