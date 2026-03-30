import { Channel, Interaction, Message, } from 'discordjs-nextgen';
import { APP_SYMBOL } from '../types.js';
import { serializeModalPayload, transformMessageLikeOptions } from '../serializer.js';
import { jsxFileTransform } from '../loader.js';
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
        if (channel && this[APP_SYMBOL]) {
            channel[APP_SYMBOL] = this[APP_SYMBOL];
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
    patchChannelGetter(Interaction.prototype);
    patchChannelGetter(Message.prototype);
    patchMethod(Interaction.prototype, 'reply', (self, input) => transformMessageLikeOptions(input, self[APP_SYMBOL]));
    patchMethod(Interaction.prototype, 'followUp', (self, input) => transformMessageLikeOptions(input, self[APP_SYMBOL]));
    patchMethod(Interaction.prototype, 'editReply', (self, input) => transformMessageLikeOptions(input, self[APP_SYMBOL]));
    patchMethod(Interaction.prototype, 'showModal', (self, input) => serializeModalPayload(input, self[APP_SYMBOL]));
    patchMethod(Message.prototype, 'reply', (self, input) => transformMessageLikeOptions(input, self[APP_SYMBOL]));
    patchMethod(Message.prototype, 'edit', (self, input) => transformMessageLikeOptions(input, self[APP_SYMBOL]));
    patchMethod(Channel.prototype, 'send', (self, input) => transformMessageLikeOptions(input, self[APP_SYMBOL]));
}
function installFileLoaderTransform(app) {
    if (loaderTransformRegistered)
        return;
    loaderTransformRegistered = true;
    const candidate = app.constructor?.FileLoader ?? globalThis.__nextgenFileLoader;
    if (candidate && typeof candidate.registerTransform === 'function') {
        candidate.registerTransform(jsxFileTransform);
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
export class JSXPlugin {
    constructor() {
        this.name = 'discordjs-nextgen-jsx';
    }
    setup(app) {
        installPrototypePatches();
        installFileLoaderTransform(app);
        const state = createState(app);
        app[APP_SYMBOL] = state;
        app.on('messageCreate', (message) => {
            message[APP_SYMBOL] = app;
            const channel = message.channel;
            if (channel) {
                channel[APP_SYMBOL] = app;
            }
        });
        app.on('interactionCreate', async (interaction) => {
            interaction[APP_SYMBOL] = app;
            const channel = interaction.channel;
            if (channel) {
                channel[APP_SYMBOL] = app;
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
//# sourceMappingURL=JSXPlugin.js.map