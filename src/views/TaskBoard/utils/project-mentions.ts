import type { IBoardUserOption } from '@/stores/interface/task-board-projects';
import type { IEditorMentionParticipant } from '@/components/TiptapEditor/interface/editor-mentions';

/** Адаптирует уже ограниченный участниками проекта справочник к компоненту чата. */
export const mapProjectMentionParticipants = (
  users: IBoardUserOption[]
): IEditorMentionParticipant[] =>
  users.map(user => ({
    id: user.key,
    label: user.value,
    subtitle: user.fullName || user.serviceNumber,
    avatarUrl: user.image || '',
    searchText: [user.value, user.fullName, user.serviceNumber, user.hint]
      .filter(Boolean)
      .join(' ')
  }));
