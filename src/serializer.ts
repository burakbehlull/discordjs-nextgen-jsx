import type { App, Interaction } from 'discordjs-nextgen';
import { APP_SYMBOL, JSX_FRAGMENT_TYPE, type JSXAppState, type JSXChild, type JSXElement, type JSXMessageLikeOptions } from './types.js';
import { isJSXElement } from './element.js';

const COMPONENTS_V2_FLAG = 1 << 15;
type SerializedComponent = Record<string, unknown>;

function normalizeChildren(input: JSXChild): JSXChild[] {
  if (Array.isArray(input)) {
    return input.flatMap((child) => normalizeChildren(child));
  }

  if (input === null || input === undefined || input === false) {
    return [];
  }

  return [input];
}

function textFromChildren(input: JSXChild): string {
  return normalizeChildren(input)
    .map((child) => {
      if (typeof child === 'string' || typeof child === 'number') {
        return String(child);
      }

      if (isJSXElement(child) && child.type === 'TextDisplay') {
        return String((child.props as any).content ?? textFromChildren((child.props as any).children));
      }

      return '';
    })
    .join('');
}

function resolveEmoji(emoji: unknown): { name: string; id?: string; animated?: boolean } | undefined {
  if (!emoji) return undefined;
  if (typeof emoji === 'string') return { name: emoji };
  return emoji as { name: string; id?: string; animated?: boolean };
}

function nextCustomId(state: JSXAppState, prefix: string): string {
  state.counter += 1;
  return `jsx:${prefix}:${state.counter}`;
}

function createLifecycleContext(map: Map<string, unknown>, customId: string) {
  return {
    dispose() {
      map.delete(customId);
    },
  };
}

function resolveState(source?: App | JSXAppState): JSXAppState | undefined {
  if (!source) return undefined;
  if ('buttonHandlers' in source && 'selectHandlers' in source && 'modalHandlers' in source) {
    return source as JSXAppState;
  }
  return (source as any)[APP_SYMBOL] as JSXAppState | undefined;
}

function isSerializedComponent(value: unknown): value is SerializedComponent {
  return Boolean(value && typeof value === 'object' && !Array.isArray(value));
}

function serializeButton(element: JSXElement, state?: JSXAppState) {
  const props = element.props as any;
  const hasHandler = typeof props.onClick === 'function';
  const customId = props.customId ?? (hasHandler && state ? nextCustomId(state, 'btn') : undefined);

  if (hasHandler && customId && state) {
    state.buttonHandlers.set(
      customId,
      async (interaction: Interaction) => {
        await props.onClick(interaction, createLifecycleContext(state.buttonHandlers, customId));
      },
    );
  }

  if (!props.url && !customId) {
    throw new Error('JSX Button bileşeni için `customId`, `url` veya `onClick` gereklidir.');
  }

  const styleMap: Record<string, number> = {
    primary: 1,
    secondary: 2,
    success: 3,
    green: 3,
    danger: 4,
    red: 4,
    link: 5,
  };

  const style =
    typeof props.style === 'number'
      ? props.style
      : styleMap[String(props.style ?? (props.url ? 'link' : 'primary')).toLowerCase()] ?? 1;

  return {
    type: 2,
    custom_id: customId,
    label: textFromChildren(props.children),
    style,
    url: props.url,
    disabled: props.disabled,
    emoji: resolveEmoji(props.emoji),
  };
}

function serializeActionRowChildren(input: JSXChild, state?: JSXAppState): SerializedComponent[] {
  const children: SerializedComponent[] = [];

  for (const child of normalizeChildren(input)) {
    if (!isJSXElement(child)) {
      throw new Error('ActionRow sadece JSX bileşenleri içerebilir.');
    }

    if (child.type === JSX_FRAGMENT_TYPE) {
      children.push(...serializeActionRowChildren((child.props as any).children, state));
      continue;
    }

    if (child.type === 'Button') {
      children.push(serializeButton(child, state));
      continue;
    }

    if (child.type === 'StringSelectMenu') {
      children.push(serializeStringSelectMenu(child, state));
      continue;
    }

    throw new Error(`ActionRow içinde desteklenmeyen bileşen: ${String(child.type)}`);
  }

  return children;
}

function serializeActionRow(element: JSXElement, state?: JSXAppState): SerializedComponent {
  const children: SerializedComponent[] = serializeActionRowChildren((element.props as any).children, state);
  return {
    type: 1,
    components: children,
  };
}

function serializeStringSelectMenu(element: JSXElement, state?: JSXAppState) {
  const props = element.props as any;
  const hasHandler = typeof props.onSelect === 'function';
  const customId = props.customId ?? (hasHandler && state ? nextCustomId(state, 'select') : undefined);

  if (!customId) {
    throw new Error('JSX StringSelectMenu bileşeni için `customId` veya `onSelect` gereklidir.');
  }

  if (hasHandler && state) {
    state.selectHandlers.set(
      customId,
      async (interaction: Interaction) => {
        await props.onSelect(interaction, createLifecycleContext(state.selectHandlers, customId));
      },
    );
  }

  const options = normalizeChildren(props.children)
    .filter(isJSXElement)
    .filter((child) => child.type === 'StringSelectMenuOption')
    .map((child) => {
      const optionProps = child.props as any;
      return {
        label: optionProps.label,
        value: optionProps.value,
        description: optionProps.description,
        emoji: resolveEmoji(optionProps.emoji),
        default: optionProps.default,
      };
    });

  return {
    type: 3,
    custom_id: customId,
    placeholder: props.placeholder,
    min_values: props.minValues,
    max_values: props.maxValues,
    disabled: props.disabled,
    options,
  };
}

function serializeTextDisplay(element: JSXElement) {
  const props = element.props as any;
  return {
    type: 10,
    content: props.content ?? textFromChildren(props.children),
  };
}

function serializeThumbnail(element: JSXElement) {
  const props = element.props as any;
  return {
    type: 11,
    media: { url: props.url },
    description: props.description,
    spoiler: props.spoiler,
  };
}

function serializeMediaGallery(element: JSXElement) {
  const items = normalizeChildren((element.props as any).children)
    .filter(isJSXElement)
    .filter((child) => child.type === 'MediaGalleryItem')
    .map((child) => {
      const itemProps = child.props as any;
      return {
        media: { url: itemProps.url },
        description: itemProps.description,
        spoiler: itemProps.spoiler,
      };
    });

  return {
    type: 12,
    items,
  };
}

function serializeFile(element: JSXElement) {
  const props = element.props as any;
  return {
    type: 13,
    file: { url: props.url },
    spoiler: props.spoiler,
  };
}

function serializeSeparator(element: JSXElement) {
  const props = element.props as any;
  const spacing =
    props.spacing === 'large' ? 2 : props.spacing === 'small' || props.spacing === undefined ? 1 : props.spacing;

  return {
    type: 14,
    divider: props.divider,
    spacing,
  };
}

function serializeSection(element: JSXElement, state?: JSXAppState): SerializedComponent {
  let accessory: SerializedComponent | undefined;
  const components: SerializedComponent[] = [];

  for (const child of normalizeChildren((element.props as any).children)) {
    if (!isJSXElement(child)) {
      components.push({ type: 10, content: String(child) });
      continue;
    }

    if (child.type === 'Thumbnail') {
      accessory = serializeThumbnail(child);
      continue;
    }

    if (child.type === 'Button') {
      accessory = serializeButton(child, state);
      continue;
    }

    components.push(...serializeMessageComponents(child, state).components);
  }

  return {
    type: 9,
    components,
    accessory,
  };
}

function serializeContainer(element: JSXElement, state?: JSXAppState): SerializedComponent {
  const props = element.props as any;
  return {
    type: 17,
    accent_color: props.accentColor,
    spoiler: props.spoiler,
    components: serializeMessageComponents(props.children, state).components,
  };
}

export function serializeMessageComponents(input: unknown, state?: JSXAppState): { components: SerializedComponent[]; usesV2: boolean } {
  const components: SerializedComponent[] = [];
  let usesV2 = false;

  for (const child of normalizeChildren(input as JSXChild)) {
    if (typeof child === 'string' || typeof child === 'number') {
      components.push({ type: 10, content: String(child) });
      usesV2 = true;
      continue;
    }

    if (!isJSXElement(child)) {
      if (isSerializedComponent(child)) {
        components.push(child);
      }
      continue;
    }

    if (child.type === JSX_FRAGMENT_TYPE) {
      const nested = serializeMessageComponents((child.props as any).children, state);
      components.push(...nested.components);
      usesV2 ||= nested.usesV2;
      continue;
    }

    switch (child.type) {
      case 'ActionRow':
        components.push(serializeActionRow(child, state));
        break;
      case 'Button':
        components.push({
          type: 1,
          components: [serializeButton(child, state)],
        });
        break;
      case 'StringSelectMenu':
        components.push({
          type: 1,
          components: [serializeStringSelectMenu(child, state)],
        });
        break;
      case 'TextDisplay':
        components.push(serializeTextDisplay(child));
        usesV2 = true;
        break;
      case 'Container':
        components.push(serializeContainer(child, state));
        usesV2 = true;
        break;
      case 'MediaGallery':
        components.push(serializeMediaGallery(child));
        usesV2 = true;
        break;
      case 'Separator':
        components.push(serializeSeparator(child));
        usesV2 = true;
        break;
      case 'Section':
        components.push(serializeSection(child, state));
        usesV2 = true;
        break;
      case 'File':
        components.push(serializeFile(child));
        usesV2 = true;
        break;
      default:
        throw new Error(`Desteklenmeyen JSX message bileşeni: ${String(child.type)}`);
    }
  }

  return { components, usesV2 };
}

function serializeTextInput(element: JSXElement): SerializedComponent {
  const props = element.props as any;
  const style = element.type === 'ParagraphInput' ? 2 : 1;

  return {
    type: 4,
    custom_id: props.customId,
    style,
    label: props.label,
    min_length: props.minLength,
    max_length: props.maxLength,
    required: props.required ?? true,
    value: props.value,
    placeholder: props.placeholder,
  };
}

function serializeLabel(element: JSXElement): SerializedComponent {
  const props = element.props as any;
  const child = normalizeChildren(props.children).find(isJSXElement);
  if (!child) {
    throw new Error('Label bileşeni bir çocuk bileşen içermelidir.');
  }

  if (child.type !== 'ShortInput' && child.type !== 'ParagraphInput') {
    throw new Error('Şimdilik Label içinde sadece ShortInput ve ParagraphInput destekleniyor.');
  }

  return {
    type: 18,
    label: props.label,
    description: props.description,
    component: serializeTextInput(child),
  };
}

export function serializeModalPayload(modal: unknown, source?: App | JSXAppState) {
  if (!isJSXElement(modal) || modal.type !== 'Modal') {
    return modal;
  }

  const state = resolveState(source);
  const props = modal.props as any;
  const hasHandler = typeof props.onSubmit === 'function';
  const customId = props.customId ?? (hasHandler && state ? nextCustomId(state, 'modal') : undefined);

  if (!customId) {
    throw new Error('JSX Modal bileşeni için `customId` veya `onSubmit` gereklidir.');
  }

  if (hasHandler && state) {
    state.modalHandlers.set(
      customId,
      async (interaction: Interaction) => {
        enrichModalValues(interaction);
        await props.onSubmit(interaction, createLifecycleContext(state.modalHandlers, customId));
      },
    );
  }

  const serializeModalChild = (child: JSXChild): SerializedComponent[] => {
    if (typeof child === 'string' || typeof child === 'number') {
      return [{
        type: 10,
        content: String(child),
      }];
    }

    if (!isJSXElement(child)) {
      return isSerializedComponent(child) ? [child] : [];
    }

    if (child.type === JSX_FRAGMENT_TYPE) {
      return normalizeChildren((child.props as any).children).flatMap((nestedChild) => serializeModalChild(nestedChild));
    }

    if (child.type === 'ShortInput' || child.type === 'ParagraphInput') {
      return [{
        type: 1,
        components: [serializeTextInput(child)],
      }];
    }

    if (child.type === 'Label') {
      return [serializeLabel(child)];
    }

    if (child.type === 'TextDisplay') {
      return [serializeTextDisplay(child)];
    }

    throw new Error(`Desteklenmeyen JSX modal bileşeni: ${String(child.type)}`);
  };

  const components: SerializedComponent[] = normalizeChildren(props.children).flatMap((child) => serializeModalChild(child));

  return {
    title: props.title,
    custom_id: customId,
    components,
  };
}

export function serializePollPayload(input: unknown) {
  if (!isJSXElement(input) || input.type !== 'Poll') {
    return input;
  }

  const props = input.props as any;
  let questionText = '';
  let questionMedia: { type: number; url: string } | undefined;
  const answers: Array<{ poll_media: { text: string; emoji?: { id?: string; name?: string; animated?: boolean } } }> = [];

  for (const child of normalizeChildren(props.children)) {
    if (!isJSXElement(child)) continue;

    if (child.type === 'PollQuestion') {
      questionText = (child.props as any).text ?? textFromChildren((child.props as any).children);
      questionMedia = (child.props as any).media;
      continue;
    }

    if (child.type === 'PollAnswer') {
      answers.push({
        poll_media: {
          text: textFromChildren((child.props as any).children),
          emoji: resolveEmoji((child.props as any).emoji),
        },
      });
    }
  }

  return {
    question: {
      text: questionText,
      media: questionMedia,
    },
    answers,
    duration: props.duration,
    allow_multiselect: props.allowMultiselect ?? false,
  };
}

export function transformMessageLikeOptions(options: unknown, app?: App): unknown {
  if (typeof options === 'string' || !options || typeof options !== 'object') {
    return options;
  }

  const nextOptions: JSXMessageLikeOptions = { ...(options as JSXMessageLikeOptions) };
  const state = resolveState(app);

  if (nextOptions.components !== undefined) {
    const serialized = serializeMessageComponents(nextOptions.components, state);
    nextOptions.components = serialized.components;

    if (serialized.usesV2) {
      nextOptions.flags = Number(nextOptions.flags ?? 0) | COMPONENTS_V2_FLAG;
      if (typeof nextOptions.content === 'string' && nextOptions.content.length > 0) {
        nextOptions.components = [
          { type: 10, content: nextOptions.content },
          ...(nextOptions.components as Record<string, unknown>[]),
        ];
        delete nextOptions.content;
      }
    }
  }

  if (nextOptions.poll !== undefined) {
    nextOptions.poll = serializePollPayload(nextOptions.poll);
  }

  return nextOptions;
}

export function enrichModalValues(interaction: Interaction): void {
  const raw = (interaction as any)._raw;
  const components = raw?.data?.components;
  if (!Array.isArray(components)) return;

  for (const entry of components) {
    if (Array.isArray(entry.components)) {
      for (const component of entry.components) {
        if (component?.custom_id && 'value' in component) {
          interaction.values[component.custom_id] = component.value;
        }
      }
    }

    if (entry?.component?.custom_id) {
      const component = entry.component;
      if ('value' in component) {
        interaction.values[component.custom_id] = component.value;
      }
      if ('values' in component) {
        interaction.values[component.custom_id] = component.values?.length === 1
          ? component.values[0]
          : component.values;
      }
    }
  }
}
