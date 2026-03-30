"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.createElement = createElement;
exports.isJSXElement = isJSXElement;
const types_js_1 = require("./types.js");
function createElement(type, props = {}, children) {
    return {
        $$typeof: types_js_1.JSX_ELEMENT_TYPE,
        type,
        props: children === undefined ? props : { ...props, children },
    };
}
function isJSXElement(value) {
    return Boolean(value &&
        typeof value === 'object' &&
        value.$$typeof === types_js_1.JSX_ELEMENT_TYPE);
}
//# sourceMappingURL=element.js.map