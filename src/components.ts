import { createElement } from './element.js';
import type {
  ActionRowProps,
  ButtonProps,
  ContainerProps,
  EmbedAuthorProps,
  EmbedColorProps,
  EmbedDescriptionProps,
  EmbedFieldProps,
  EmbedFieldTextProps,
  EmbedFieldsProps,
  EmbedFooterProps,
  EmbedImageProps,
  EmbedProps,
  EmbedTimestampProps,
  EmbedTitleProps,
  FileProps,
  LabelProps,
  MediaGalleryItemProps,
  MediaGalleryProps,
  ModalProps,
  PollAnswerProps,
  PollProps,
  PollQuestionProps,
  SectionProps,
  SeparatorProps,
  StringSelectMenuOptionProps,
  StringSelectMenuProps,
  TextDisplayProps,
  TextInputProps,
  ThumbnailProps,
} from './types.js';

export function ActionRow(props: ActionRowProps) {
  return createElement<ActionRowProps>('ActionRow', props);
}

export function Button(props: ButtonProps) {
  return createElement<ButtonProps>('Button', props);
}

export function StringSelectMenu(props: StringSelectMenuProps) {
  return createElement<StringSelectMenuProps>('StringSelectMenu', props);
}

export function StringSelectMenuOption(props: StringSelectMenuOptionProps) {
  return createElement<StringSelectMenuOptionProps>('StringSelectMenuOption', props);
}

export function Modal(props: ModalProps) {
  return createElement<ModalProps>('Modal', props);
}

export function ShortInput(props: TextInputProps) {
  return createElement<TextInputProps>('ShortInput', props);
}

export function ParagraphInput(props: TextInputProps) {
  return createElement<TextInputProps>('ParagraphInput', props);
}

export function Poll(props: PollProps) {
  return createElement<PollProps>('Poll', props);
}

export function PollQuestion(props: PollQuestionProps) {
  return createElement<PollQuestionProps>('PollQuestion', props);
}

export function PollAnswer(props: PollAnswerProps) {
  return createElement<PollAnswerProps>('PollAnswer', props);
}

export function TextDisplay(props: TextDisplayProps) {
  return createElement<TextDisplayProps>('TextDisplay', props);
}

export function Container(props: ContainerProps) {
  return createElement<ContainerProps>('Container', props);
}

export function MediaGallery(props: MediaGalleryProps) {
  return createElement<MediaGalleryProps>('MediaGallery', props);
}

export function MediaGalleryItem(props: MediaGalleryItemProps) {
  return createElement<MediaGalleryItemProps>('MediaGalleryItem', props);
}

export function Separator(props: SeparatorProps) {
  return createElement<SeparatorProps>('Separator', props);
}

export function Section(props: SectionProps) {
  return createElement<SectionProps>('Section', props);
}

export function Thumbnail(props: ThumbnailProps) {
  return createElement<ThumbnailProps>('Thumbnail', props);
}

export function File(props: FileProps) {
  return createElement<FileProps>('File', props);
}

export function Label(props: LabelProps) {
  return createElement<LabelProps>('Label', props);
}

export function Embed(props: EmbedProps) {
  return createElement<EmbedProps>('Embed', props);
}

export function Author(props: EmbedAuthorProps) {
  return createElement<EmbedAuthorProps>('Author', props);
}

export function Title(props: EmbedTitleProps) {
  return createElement<EmbedTitleProps>('Title', props);
}

export function Description(props: EmbedDescriptionProps) {
  return createElement<EmbedDescriptionProps>('Description', props);
}

export function Footer(props: EmbedFooterProps) {
  return createElement<EmbedFooterProps>('Footer', props);
}

export function Field(props: EmbedFieldProps) {
  return createElement<EmbedFieldProps>('Field', props);
}

export function Fields(props: EmbedFieldsProps) {
  return createElement<EmbedFieldsProps>('Fields', props);
}

export function FieldText(props: EmbedFieldTextProps) {
  return createElement<EmbedFieldTextProps>('FieldText', props);
}

export function Image(props: EmbedImageProps) {
  return createElement<EmbedImageProps>('Image', props);
}

export function Timestamp(props: EmbedTimestampProps) {
  return createElement<EmbedTimestampProps>('Timestamp', props);
}

export function Color(props: EmbedColorProps) {
  return createElement<EmbedColorProps>('Color', props);
}
