import type { App, Interaction } from 'discordjs-nextgen';
import { APP_SYMBOL, JSX_FRAGMENT_TYPE, type JSXAppState, type JSXChild, type JSXElement, type JSXMessageLikeOptions } from './types.js';
import { isJSXElement } from './element.js';

const COMPONENTS_V2_FLAG = 1 << 15;
type SerializedComponent = Record<string, unknown>;
const EMBED_LIMITS = {
  title: 256,
  description: 4096,
  footerText: 2048,
  authorName: 256,
  fieldName: 256,
  fieldValue: 1024,
  fields: 25,
  totalCharacters: 6000,
} as const;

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

function textPropOrChildren(props: Record<string, unknown>, ...keys: string[]): string {
  for (const key of keys) {
    const value = props[key];
    if (typeof value === 'string' || typeof value === 'number') {
      return String(value);
    }
  }

  return textFromChildren(props.children as JSXChild);
}

function resolveEmbedColor(input: unknown): number | undefined {
  if (typeof input === 'number' && Number.isFinite(input)) {
    return input;
  }

  if (typeof input === 'string') {
    const normalized = input.trim();
    if (!normalized) return undefined;

    if (/^#?[0-9a-f]{6}$/i.test(normalized)) {
      return parseInt(normalized.replace('#', ''), 16);
    }

    if (/^0x[0-9a-f]+$/i.test(normalized)) {
      return Number(normalized);
    }

    const parsed = Number(normalized);
    if (Number.isFinite(parsed)) {
      return parsed;
    }
  }

  return undefined;
}

function randomEmbedColor(): number {
  return Math.floor(Math.random() * 0xffffff) + 1;
}

function ensureEmbedFields(embed: Record<string, unknown>): Record<string, unknown>[] {
  const fields = (embed.fields as Record<string, unknown>[] | undefined) ?? [];
  embed.fields = fields;
  return fields;
}

function serializeEmbedTimestamp(timestamp: unknown): string | undefined {
  if (timestamp === undefined || timestamp === null || timestamp === false) return undefined;
  if (timestamp === true) return new Date().toISOString();
  if (timestamp instanceof Date) return timestamp.toISOString();
  if (typeof timestamp === 'number') return new Date(timestamp).toISOString();
  if (typeof timestamp === 'string') {
    const parsed = new Date(timestamp);
    return Number.isNaN(parsed.getTime()) ? timestamp : parsed.toISOString();
  }
  return undefined;
}

function pushEmbedField(embed: Record<string, unknown>, field: Record<string, unknown>): void {
  ensureEmbedFields(embed).push(
    Object.fromEntries(
      Object.entries(field).filter(([, value]) => value !== undefined),
    ),
  );
}

function serializeEmbedFieldsGroup(embed: Record<string, unknown>, input: JSXChild): void {
  for (const child of normalizeChildren(input)) {
    if (!isJSXElement(child)) {
      continue;
    }

    if (child.type === JSX_FRAGMENT_TYPE || child.type === 'Fields') {
      serializeEmbedFieldsGroup(embed, (child.props as any).children);
      continue;
    }

    if (child.type === 'FieldText') {
      const childProps = child.props as any;
      pushEmbedField(embed, {
        name: textFromChildren(childProps.children),
        value: childProps.value,
        inline: childProps.inline,
      });
      continue;
    }

    if (child.type === 'Field') {
      const childProps = child.props as any;
      pushEmbedField(embed, {
        name: textPropOrChildren(childProps, 'name'),
        value: textPropOrChildren(childProps, 'value'),
        inline: childProps.inline,
      });
      continue;
    }

    throw new Error(`Fields içinde desteklenmeyen JSX embed bileşeni: ${String(child.type)}`);
  }
}

function applyEmbedChild(embed: Record<string, unknown>, child: JSXChild): void {
  if (!isJSXElement(child)) {
    return;
  }

  if (child.type === JSX_FRAGMENT_TYPE) {
    for (const nestedChild of normalizeChildren((child.props as any).children)) {
      applyEmbedChild(embed, nestedChild);
    }
    return;
  }

  const childProps = child.props as any;
  switch (child.type) {
    case 'Color': {
      const explicitColor = resolveEmbedColor(childProps.value ?? textFromChildren(childProps.children));
      embed.color = explicitColor ?? (childProps.random ? randomEmbedColor() : embed.color);
      break;
    }
    case 'Author':
      embed.author = {
        name: textPropOrChildren(childProps, 'name'),
        icon_url: childProps.iconUrl,
        url: childProps.url,
      };
      break;
    case 'Title':
      embed.title = textPropOrChildren(childProps, 'text');
      if (childProps.url && embed.url === undefined) {
        embed.url = childProps.url;
      }
      break;
    case 'Description':
      embed.description = textPropOrChildren(childProps, 'text');
      break;
    case 'Footer':
      embed.footer = {
        text: textPropOrChildren(childProps, 'text'),
        icon_url: childProps.iconUrl,
      };
      break;
    case 'Field': {
      pushEmbedField(embed, {
        name: textPropOrChildren(childProps, 'name'),
        value: textPropOrChildren(childProps, 'value'),
        inline: childProps.inline,
      });
      break;
    }
    case 'Fields':
      serializeEmbedFieldsGroup(embed, childProps.children);
      break;
    case 'FieldText':
      pushEmbedField(embed, {
        name: textFromChildren(childProps.children),
        value: childProps.value,
        inline: childProps.inline,
      });
      break;
    case 'Image':
      embed.image = {
        url: childProps.url,
      };
      break;
    case 'Timestamp':
      embed.timestamp = serializeEmbedTimestamp(childProps.value ?? true);
      break;
    case 'Thumbnail':
      embed.thumbnail = {
        url: childProps.url,
      };
      break;
    default:
      throw new Error(`Desteklenmeyen JSX embed bileşeni: ${String(child.type)}`);
  }
}

function serializeEmbed(element: JSXElement): Record<string, unknown> {
  const props = element.props as any;
  const embed: Record<string, unknown> = {
    color: resolveEmbedColor(props.color),
    url: props.url,
    timestamp: serializeEmbedTimestamp(props.timestamp),
  };

  for (const child of normalizeChildren(props.children)) {
    applyEmbedChild(embed, child);
  }

  return Object.fromEntries(
    Object.entries(embed).filter(([, value]) => value !== undefined),
  );
}

function assertEmbedText(value: unknown, label: string, maxLength: number): void {
  if (value === undefined) return;
  if (typeof value !== 'string') {
    throw new Error(`Embed ${label} string olmalidir.`);
  }
  if (value.length === 0) {
    throw new Error(`Embed ${label} bos birakilamaz.`);
  }
  if (value.length > maxLength) {
    throw new Error(`Embed ${label} en fazla ${maxLength} karakter olabilir.`);
  }
}

function validateEmbed(embed: Record<string, unknown>, index: number): void {
  const labelPrefix = `#${index + 1}`;
  assertEmbedText(embed.title, `${labelPrefix} title`, EMBED_LIMITS.title);
  assertEmbedText(embed.description, `${labelPrefix} description`, EMBED_LIMITS.description);

  const author = embed.author as Record<string, unknown> | undefined;
  if (author) {
    assertEmbedText(author.name, `${labelPrefix} author.name`, EMBED_LIMITS.authorName);
  }

  const footer = embed.footer as Record<string, unknown> | undefined;
  if (footer) {
    assertEmbedText(footer.text, `${labelPrefix} footer.text`, EMBED_LIMITS.footerText);
  }

  const fields = embed.fields as Record<string, unknown>[] | undefined;
  if (fields) {
    if (fields.length > EMBED_LIMITS.fields) {
      throw new Error(`Embed ${labelPrefix} en fazla ${EMBED_LIMITS.fields} field icerebilir.`);
    }

    for (let fieldIndex = 0; fieldIndex < fields.length; fieldIndex += 1) {
      const field = fields[fieldIndex];
      const fieldPrefix = `${labelPrefix} fields[${fieldIndex}]`;
      assertEmbedText(field.name, `${fieldPrefix}.name`, EMBED_LIMITS.fieldName);
      assertEmbedText(field.value, `${fieldPrefix}.value`, EMBED_LIMITS.fieldValue);
    }
  }

  const totalCharacters =
    (typeof embed.title === 'string' ? embed.title.length : 0) +
    (typeof embed.description === 'string' ? embed.description.length : 0) +
    (typeof author?.name === 'string' ? author.name.length : 0) +
    (typeof footer?.text === 'string' ? footer.text.length : 0) +
    (fields?.reduce((sum, field) => {
      const nameLength = typeof field.name === 'string' ? field.name.length : 0;
      const valueLength = typeof field.value === 'string' ? field.value.length : 0;
      return sum + nameLength + valueLength;
    }, 0) ?? 0);

  if (totalCharacters > EMBED_LIMITS.totalCharacters) {
    throw new Error(`Embed ${labelPrefix} toplamda en fazla ${EMBED_LIMITS.totalCharacters} karakter olabilir.`);
  }

  if (Object.keys(embed).length === 0) {
    throw new Error(`Embed ${labelPrefix} bos olamaz.`);
  }
}

export function serializeEmbedsPayload(input: unknown): unknown {
  const embeds: Record<string, unknown>[] = [];

  for (const child of normalizeChildren(input as JSXChild)) {
    if (!isJSXElement(child)) {
      if (child && typeof child === 'object' && !Array.isArray(child)) {
        embeds.push(child as Record<string, unknown>);
      }
      continue;
    }

    if (child.type === JSX_FRAGMENT_TYPE) {
      const nested = serializeEmbedsPayload((child.props as any).children);
      if (Array.isArray(nested)) {
        embeds.push(...nested);
      }
      continue;
    }

    if (child.type !== 'Embed') {
      throw new Error(`Embeds içinde sadece Embed bileşeni destekleniyor. Alınan: ${String(child.type)}`);
    }

    embeds.push(serializeEmbed(child));
  }

  embeds.forEach((embed, index) => validateEmbed(embed, index));

  return embeds;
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
      if (nextOptions.embeds !== undefined) {
        throw new Error('Components v2 ile birlikte embeds kullanilamaz. Embed yerine Container, Section ve TextDisplay gibi v2 bilesenlerini kullanin.');
      }
      if (nextOptions.poll !== undefined) {
        throw new Error('Components v2 ile birlikte poll kullanilamaz.');
      }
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

  if (nextOptions.embeds !== undefined) {
    nextOptions.embeds = serializeEmbedsPayload(nextOptions.embeds);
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
