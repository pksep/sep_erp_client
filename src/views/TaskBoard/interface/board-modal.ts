import type { ITaskBoardBoard } from '@/stores/task-board';

export interface IBoardModalProps {
  open: boolean;
  isSaving?: boolean;
  dataTestid?: string;
  board?: Pick<
    ITaskBoardBoard,
    'id' | 'title' | 'createdAt' | 'startDate' | 'endDate' | 'isArchived'
  > | null;
}
