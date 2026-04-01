import type { App, Interaction } from 'discordjs-nextgen';
import { type JSXAppState } from './types.js';
type SerializedComponent = Record<string, unknown>;
export declare function serializeEmbedsPayload(input: unknown): unknown;
export declare function serializeMessageComponents(input: unknown, state?: JSXAppState): {
    components: SerializedComponent[];
    usesV2: boolean;
};
export declare function serializeModalPayload(modal: unknown, source?: App | JSXAppState): unknown;
export declare function serializePollPayload(input: unknown): unknown;
export declare function transformMessageLikeOptions(options: unknown, app?: App): unknown;
export declare function enrichModalValues(interaction: Interaction): void;
export {};
//# sourceMappingURL=serializer.d.ts.map
