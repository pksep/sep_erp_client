import type { ITaskBoardBoard } from '@/stores/interface/task-board';
import type { IBoardUserOption } from '@/stores/interface/task-board-projects';

/** Отсутствие membersIds сохраняет состав при правке либо включает всех при создании. */
export interface IBoardForm {
  name: string;
  startDate: Date | null;
  endDate: Date | null;
  membersIds?: string[];
}

export interface IBoardModalProps {
  open: boolean;
  isSaving?: boolean;
  dataTestid?: string;
  usersOptions?: IBoardUserOption[];
  board?: Pick<
    ITaskBoardBoard,
    | 'id'
    | 'title'
    | 'createdAt'
    | 'startDate'
    | 'endDate'
    | 'isArchived'
    | 'membersIds'
  > | null;
}
