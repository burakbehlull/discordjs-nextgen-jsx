import { createElement } from './element.js';
import type {
  ActionRowProps,
  ButtonProps,
  ContainerProps,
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
