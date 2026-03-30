"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.JSXPlugin = void 0;
const discordjs_nextgen_1 = require("discordjs-nextgen");
const types_js_1 = require("../types.js");
const serializer_js_1 = require("../serializer.js");
const loader_js_1 = require("../loader.js");
let patched = false;
let loaderTransformRegistered = false;
function patchMethod(target, methodName, transform) {
    const original = target[methodName];
    if (!original || original.__nextgenJsxPatched)
        return;
    const wrapped = async function patchedMethod(input, ...rest) {
        const nextInput = transform(this, input);
        return original.call(this, nextInput, ...rest);
    };
    wrapped.__nextgenJsxPatched = true;
    target[methodName] = wrapped;
}
function patchChannelGetter(target) {
    const descriptor = Object.getOwnPropertyDescriptor(target, 'channel');
    if (!descriptor?.get || descriptor.get.__nextgenJsxPatched)
        return;
    const originalGet = descriptor.get;
    const patchedGet = function patchedChannelGetter() {
        const channel = originalGet.call(this);
        if (channel && this[types_js_1.APP_SYMBOL]) {
            channel[types_js_1.APP_SYMBOL] = this[types_js_1.APP_SYMBOL];
        }
        return channel;
    };
    patchedGet.__nextgenJsxPatched = true;
    Object.defineProperty(target, 'channel', {
        ...descriptor,
        get: patchedGet,
    });
}
function installPrototypePatches() {
    if (patched)
        return;
    patched = true;
    patchChannelGetter(discordjs_nextgen_1.Interaction.prototype);
    patchChannelGetter(discordjs_nextgen_1.Message.prototype);
    patchMethod(discordjs_nextgen_1.Interaction.prototype, 'reply', (self, input) => (0, serializer_js_1.transformMessageLikeOptions)(input, self[types_js_1.APP_SYMBOL]));
    patchMethod(discordjs_nextgen_1.Interaction.prototype, 'followUp', (self, input) => (0, serializer_js_1.transformMessageLikeOptions)(input, self[types_js_1.APP_SYMBOL]));
    patchMethod(discordjs_nextgen_1.Interaction.prototype, 'editReply', (self, input) => (0, serializer_js_1.transformMessageLikeOptions)(input, self[types_js_1.APP_SYMBOL]));
    patchMethod(discordjs_nextgen_1.Interaction.prototype, 'showModal', (self, input) => (0, serializer_js_1.serializeModalPayload)(input, self[types_js_1.APP_SYMBOL]));
    patchMethod(discordjs_nextgen_1.Message.prototype, 'reply', (self, input) => (0, serializer_js_1.transformMessageLikeOptions)(input, self[types_js_1.APP_SYMBOL]));
    patchMethod(discordjs_nextgen_1.Message.prototype, 'edit', (self, input) => (0, serializer_js_1.transformMessageLikeOptions)(input, self[types_js_1.APP_SYMBOL]));
    patchMethod(discordjs_nextgen_1.Channel.prototype, 'send', (self, input) => (0, serializer_js_1.transformMessageLikeOptions)(input, self[types_js_1.APP_SYMBOL]));
}
function installFileLoaderTransform(app) {
    if (loaderTransformRegistered)
        return;
    loaderTransformRegistered = true;
    const candidate = app.constructor?.FileLoader ?? globalThis.__nextgenFileLoader;
    if (candidate && typeof candidate.registerTransform === 'function') {
        candidate.registerTransform(loader_js_1.jsxFileTransform);
    }
}
function createState(app) {
    return {
        app,
        buttonHandlers: new Map(),
        selectHandlers: new Map(),
        modalHandlers: new Map(),
        counter: 0,
    };
}
class JSXPlugin {
    constructor() {
        this.name = 'discordjs-nextgen-jsx';
    }
    setup(app) {
        installPrototypePatches();
        installFileLoaderTransform(app);
        const state = createState(app);
        app[types_js_1.APP_SYMBOL] = state;
        app.on('messageCreate', (message) => {
            message[types_js_1.APP_SYMBOL] = app;
            const channel = message.channel;
            if (channel) {
                channel[types_js_1.APP_SYMBOL] = app;
            }
        });
        app.on('interactionCreate', async (interaction) => {
            interaction[types_js_1.APP_SYMBOL] = app;
            const channel = interaction.channel;
            if (channel) {
                channel[types_js_1.APP_SYMBOL] = app;
            }
            if (interaction.isButton && interaction.customId) {
                const handler = state.buttonHandlers.get(interaction.customId);
                if (handler) {
                    await handler(interaction, {
                        dispose: () => state.buttonHandlers.delete(interaction.customId),
                    });
                    return;
                }
            }
            if (interaction.isSelectMenu && interaction.customId) {
                const handler = state.selectHandlers.get(interaction.customId);
                if (handler) {
                    await handler(interaction, {
                        dispose: () => state.selectHandlers.delete(interaction.customId),
                    });
                    return;
                }
            }
            if (interaction.isModalSubmit && interaction.customId) {
                const handler = state.modalHandlers.get(interaction.customId);
                if (handler) {
                    await handler(interaction, {
                        dispose: () => state.modalHandlers.delete(interaction.customId),
                    });
                }
            }
        });
    }
}
exports.JSXPlugin = JSXPlugin;
//# sourceMappingURL=JSXPlugin.js.map