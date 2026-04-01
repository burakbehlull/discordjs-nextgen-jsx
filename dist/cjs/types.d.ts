import type { App, Interaction } from 'discordjs-nextgen';
export declare const JSX_ELEMENT_TYPE: unique symbol;
export declare const JSX_FRAGMENT_TYPE: unique symbol;
export declare const APP_SYMBOL: unique symbol;
export type JSXPrimitive = string | number | boolean | null | undefined;
export type JSXChild = JSXPrimitive | JSXElement | JSXChild[];
export interface JSXElement<P = Record<string, unknown>> {
    $$typeof: symbol;
    type: string | symbol;
    props: P & {
        children?: JSXChild;
    };
}
export interface JSXLifecycleContext {
    dispose(): void;
}
export type JSXButtonHandler = (interaction: Interaction, context: JSXLifecycleContext) => Promise<void> | void;
export type JSXSelectHandler = (interaction: Interaction, context: JSXLifecycleContext) => Promise<void> | void;
export type JSXModalHandler = (interaction: Interaction, context: JSXLifecycleContext) => Promise<void> | void;
export interface JSXAppState {
    app: App;
    buttonHandlers: Map<string, JSXButtonHandler>;
    selectHandlers: Map<string, JSXSelectHandler>;
    modalHandlers: Map<string, JSXModalHandler>;
    counter: number;
}
export interface ButtonProps {
    children?: JSXChild;
    style?: string | number;
    customId?: string;
    url?: string;
    disabled?: boolean;
    emoji?: string | {
        name: string;
        id?: string;
        animated?: boolean;
    };
    onClick?: JSXButtonHandler;
}
export interface ActionRowProps {
    children?: JSXChild;
}
export interface StringSelectMenuProps {
    children?: JSXChild;
    customId?: string;
    placeholder?: string;
    minValues?: number;
    maxValues?: number;
    disabled?: boolean;
    onSelect?: JSXSelectHandler;
}
export interface StringSelectMenuOptionProps {
    label: string;
    value: string;
    description?: string;
    emoji?: string | {
        name: string;
        id?: string;
        animated?: boolean;
    };
    default?: boolean;
}
export interface ModalProps {
    children?: JSXChild;
    title: string;
    customId?: string;
    onSubmit?: JSXModalHandler;
}
export interface TextInputProps {
    customId: string;
    label?: string;
    placeholder?: string;
    required?: boolean;
    value?: string;
    minLength?: number;
    maxLength?: number;
}
export interface PollProps {
    children?: JSXChild;
    duration: number;
    allowMultiselect?: boolean;
}
export interface PollQuestionProps {
    children?: JSXChild;
    text?: string;
    media?: {
        type: number;
        url: string;
    };
}
export interface PollAnswerProps {
    children?: JSXChild;
    emoji?: string | {
        id?: string;
        name?: string;
        animated?: boolean;
    };
}
export interface TextDisplayProps {
    children?: JSXChild;
    content?: string;
}
export interface ContainerProps {
    children?: JSXChild;
    accentColor?: number;
    spoiler?: boolean;
}
export interface MediaGalleryProps {
    children?: JSXChild;
}
export interface MediaGalleryItemProps {
    url: string;
    description?: string;
    spoiler?: boolean;
}
export interface SeparatorProps {
    divider?: boolean;
    spacing?: number | 'small' | 'large';
}
export interface SectionProps {
    children?: JSXChild;
}
export interface ThumbnailProps {
    url: string;
    description?: string;
    spoiler?: boolean;
}
export interface FileProps {
    url: string;
    spoiler?: boolean;
}
export interface LabelProps {
    children?: JSXChild;
    label: string;
    description?: string;
}
export interface EmbedProps {
    children?: JSXChild;
    color?: number;
    url?: string;
    timestamp?: string | number | Date | boolean;
}
export interface EmbedAuthorProps {
    children?: JSXChild;
    name?: string;
    iconUrl?: string;
    url?: string;
}
export interface EmbedTitleProps {
    children?: JSXChild;
    text?: string;
    url?: string;
}
export interface EmbedDescriptionProps {
    children?: JSXChild;
    text?: string;
}
export interface EmbedFooterProps {
    children?: JSXChild;
    text?: string;
    iconUrl?: string;
}
export interface EmbedFieldProps {
    children?: JSXChild;
    name?: string;
    value?: string;
    inline?: boolean;
}
export interface EmbedFieldsProps {
    children?: JSXChild;
}
export interface EmbedFieldTextProps {
    children?: JSXChild;
    value: string;
    inline?: boolean;
}
export interface EmbedImageProps {
    url: string;
}
export interface EmbedTimestampProps {
    value?: string | number | Date | boolean;
}
export interface EmbedColorProps {
    children?: JSXChild;
    value?: number | string;
    random?: boolean;
}
export interface JSXMessageLikeOptions {
    content?: string;
    components?: unknown;
    embeds?: unknown;
    flags?: number;
    poll?: unknown;
    [key: string]: unknown;
}
//# sourceMappingURL=types.d.ts.map
