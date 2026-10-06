import type { InjectionKey, ComputedRef } from 'vue';
import type { EditorState } from '@tiptap/pm/state';
import type {
  IEditorMentionContext,
  IEditorMentionParticipant,
  TEditorMentionConfig
} from '../interface/editor-mentions';

/** Ограниченный контекст участников наследуется ответами комментариев. */
export const EDITOR_MENTION_PARTICIPANTS_KEY: InjectionKey<
  ComputedRef<IEditorMentionParticipant[]>
> = Symbol('editor-mention-participants');

/** Проверяет элемент перед передачей в публичные callbacks редактора YUI. */
const isMentionParticipant = (
  item: unknown
): item is IEditorMentionParticipant =>
  typeof item === 'object' &&
  item !== null &&
  'id' in item &&
  typeof item.id === 'string' &&
  'label' in item &&
  typeof item.label === 'string' &&
  'subtitle' in item &&
  typeof item.subtitle === 'string' &&
  'avatarUrl' in item &&
  typeof item.avatarUrl === 'string' &&
  'searchText' in item &&
  typeof item.searchText === 'string';

/** Использует тот же формат вставки и те же поля меню, что и обычный чат. */
export const EDITOR_MENTION_CONFIG: TEditorMentionConfig = {
  getKey: (item, index): string | number =>
    isMentionParticipant(item) ? item.id : index,
  getLabel: (item): string => (isMentionParticipant(item) ? item.label : ''),
  getSubtitle: (item): string =>
    isMentionParticipant(item) ? item.subtitle : '',
  getAvatarUrl: (item): string =>
    isMentionParticipant(item) ? item.avatarUrl : '',
  getAvatarDefaultImage: (): string => '',
  getAvatarInitials: (item): string =>
    isMentionParticipant(item) ? item.label : '',
  // Справочник проекта не содержит присутствие в чате: статус не выдумываем.
  getIsOnline: (): boolean => false,
  getInsertLabel: (item): string =>
    isMentionParticipant(item) ? `@${item.label} ` : '',
  getInsertAttrs: (item): Record<string, string> =>
    isMentionParticipant(item) ? { userId: item.id } : {}
};

/** Нормализует поиск по ФИО, логину и табельному номеру без изменения подписей. */
export const normalizeMentionSearch = (value: string): string =>
  value.normalize('NFKC').trim().toLocaleLowerCase('ru').replace(/ё/g, 'е');

/** Отбирает только переданных владельцем редактора участников, а не всех пользователей. */
export const filterMentionParticipants = (
  participants: IEditorMentionParticipant[],
  query: string
): IEditorMentionParticipant[] => {
  const search = normalizeMentionSearch(query);

  if (!search) return participants;

  return participants.filter(participant =>
    normalizeMentionSearch(participant.searchText).includes(search)
  );
};

/** Повторяет контекст @ из чата, не захватывая текст за уже вставленным упоминанием. */
export const getEditorMentionContext = (
  state: EditorState
): IEditorMentionContext | null => {
  if (!state.selection.empty) return null;

  const { $from } = state.selection;

  // Код остаётся обычным текстом: его схема не допускает inline-упоминания.
  if (!$from.parent.inlineContent || $from.parent.type.spec.code) return null;

  const rangeStart = Math.max(0, $from.parentOffset - 50);
  const textBefore = $from.parent.textBetween(
    rangeStart,
    $from.parentOffset,
    '\n',
    '\ufffc'
  );
  const match = textBefore.match(/@([^\s\ufffc]*)$/);

  if (!match) return null;

  return {
    from: $from.start() + rangeStart + (match.index ?? 0),
    to: $from.pos,
    query: match[1].toLocaleLowerCase('ru')
  };
};
