import type { IBoardUserOption } from '@/stores/task-board-projects';

export interface KnowledgeBaseAccessSettingsProps {
  documentId: number | null;
  title: string;
  open: boolean;
  usersOptions: IBoardUserOption[];
  loadUsers: () => Promise<boolean>;
}
