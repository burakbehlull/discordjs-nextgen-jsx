import {
  Channel,
  Interaction,
  Message,
  type App,
  type AppPlugin,
} from 'discordjs-nextgen';
import { APP_SYMBOL, type JSXAppState } from '../types.js';
import { serializeModalPayload, transformMessageLikeOptions } from '../serializer.js';
import { jsxFileTransform } from '../loader.js';

type AsyncMethod = (...args: any[]) => Promise<any>;

let patched = false;
let loaderTransformRegistered = false;

function patchMethod(target: Record<string, any>, methodName: string, transform: (self: any, input: unknown) => unknown) {
  const original = target[methodName] as AsyncMethod | undefined;
  if (!original || (original as any).__nextgenJsxPatched) return;

  const wrapped: AsyncMethod = async function patchedMethod(this: any, input: unknown, ...rest: any[]) {
    const nextInput = transform(this, input);
    return original.call(this, nextInput, ...rest);
  };

  (wrapped as any).__nextgenJsxPatched = true;
  target[methodName] = wrapped;
}

function patchChannelGetter(target: Record<string, any>) {
  const descriptor = Object.getOwnPropertyDescriptor(target, 'channel');
  if (!descriptor?.get || (descriptor.get as any).__nextgenJsxPatched) return;

  const originalGet = descriptor.get;
  const patchedGet = function patchedChannelGetter(this: any) {
    const channel = originalGet.call(this);
    if (channel && this[APP_SYMBOL]) {
      channel[APP_SYMBOL] = this[APP_SYMBOL];
    }
    return channel;
  };

  (patchedGet as any).__nextgenJsxPatched = true;
  Object.defineProperty(target, 'channel', {
    ...descriptor,
    get: patchedGet,
  });
}

function installPrototypePatches() {
  if (patched) return;
  patched = true;

  patchChannelGetter((Interaction as any).prototype);
  patchChannelGetter((Message as any).prototype);

  patchMethod((Interaction as any).prototype, 'reply', (self, input) =>
    transformMessageLikeOptions(input, self[APP_SYMBOL]),
  );
  patchMethod((Interaction as any).prototype, 'followUp', (self, input) =>
    transformMessageLikeOptions(input, self[APP_SYMBOL]),
  );
  patchMethod((Interaction as any).prototype, 'editReply', (self, input) =>
    transformMessageLikeOptions(input, self[APP_SYMBOL]),
  );
  patchMethod((Interaction as any).prototype, 'showModal', (self, input) =>
    serializeModalPayload(input, self[APP_SYMBOL]),
  );
  patchMethod((Message as any).prototype, 'reply', (self, input) =>
    transformMessageLikeOptions(input, self[APP_SYMBOL]),
  );
  patchMethod((Message as any).prototype, 'edit', (self, input) =>
    transformMessageLikeOptions(input, self[APP_SYMBOL]),
  );
  patchMethod((Channel as any).prototype, 'send', (self, input) =>
    transformMessageLikeOptions(input, self[APP_SYMBOL]),
  );
}

function installFileLoaderTransform(app: App): void {
  if (loaderTransformRegistered) return;
  loaderTransformRegistered = true;

  const candidate = (app as any).constructor?.FileLoader ?? (globalThis as any).__nextgenFileLoader;
  if (candidate && typeof candidate.registerTransform === 'function') {
    candidate.registerTransform(jsxFileTransform);
  }
}

function createState(app: App): JSXAppState {
  return {
    app,
    buttonHandlers: new Map(),
    selectHandlers: new Map(),
    modalHandlers: new Map(),
    counter: 0,
  };
}

export class JSXPlugin implements AppPlugin {
  name = 'discordjs-nextgen-jsx';

  setup(app: App): void {
    installPrototypePatches();
    installFileLoaderTransform(app);

    const state = createState(app);
    (app as any)[APP_SYMBOL] = state;

    app.on('messageCreate', (message: Message) => {
      (message as any)[APP_SYMBOL] = app;
      const channel = (message as any).channel;
      if (channel) {
        (channel as any)[APP_SYMBOL] = app;
      }
    });

    app.on('interactionCreate', async (interaction: Interaction) => {
      (interaction as any)[APP_SYMBOL] = app;
      const channel = (interaction as any).channel;
      if (channel) {
        (channel as any)[APP_SYMBOL] = app;
      }

      if (interaction.isButton && interaction.customId) {
        const handler = state.buttonHandlers.get(interaction.customId);
        if (handler) {
          await handler(interaction, {
            dispose: () => state.buttonHandlers.delete(interaction.customId!),
          });
          return;
        }
      }

      if (interaction.isSelectMenu && interaction.customId) {
        const handler = state.selectHandlers.get(interaction.customId);
        if (handler) {
          await handler(interaction, {
            dispose: () => state.selectHandlers.delete(interaction.customId!),
          });
          return;
        }
      }

      if (interaction.isModalSubmit && interaction.customId) {
        const handler = state.modalHandlers.get(interaction.customId);
        if (handler) {
          await handler(interaction, {
            dispose: () => state.modalHandlers.delete(interaction.customId!),
          });
        }
      }
    });
  }
}
