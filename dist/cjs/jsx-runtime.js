"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.Fragment = void 0;
exports.jsx = jsx;
exports.jsxs = jsxs;
const element_js_1 = require("./element.js");
const types_js_1 = require("./types.js");
exports.Fragment = types_js_1.JSX_FRAGMENT_TYPE;
function jsx(type, props, key) {
    void key;
    return resolve(type, props);
}
function jsxs(type, props, key) {
    void key;
    return resolve(type, props);
}
function resolve(type, props) {
    if (typeof type === 'function') {
        return type(props ?? {});
    }
    return (0, element_js_1.createElement)(type, props ?? {});
}
//# sourceMappingURL=jsx-runtime.js.map