import { computed, ref } from 'vue';
import type {
  IEditorMentionParticipant,
  IEditorMentions
} from '../interface/editor-mentions';
import {
  EDITOR_MENTION_CONFIG,
  filterMentionParticipants
} from '../utils/editor-mentions';

/** Даёт каждому редактору независимый поиск в одном ограниченном списке участников. */
export const useEditorMentions = (
  getParticipants: () => IEditorMentionParticipant[]
): IEditorMentions => {
  const search = ref('');
  const mentionItems = computed((): IEditorMentionParticipant[] =>
    filterMentionParticipants(getParticipants(), search.value)
  );

  /** Обновляет запрос, не меняя содержимое и не отправляя комментарий. */
  const handleMentionChange = (query: string | null): void => {
    search.value = query ?? '';
  };

  return {
    mentionItems,
    mentionConfig: EDITOR_MENTION_CONFIG,
    handleMentionChange
  };
};
