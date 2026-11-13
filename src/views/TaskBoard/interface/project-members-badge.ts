import type { IBoardUserOption } from '@/stores/interface/task-board-projects';

export interface IProjectMembersBadgeProps {
  count: number;
  memberIds?: string[];
  users?: IBoardUserOption[];
  loading?: boolean;
  error?: string;
  dataTestid?: string;
}
