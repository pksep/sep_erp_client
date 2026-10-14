import type {
  IBoardForm,
  IBoardModalProps
} from '../../src/views/TaskBoard/interface/board-modal';
import type { ITaskBoardBoard } from '../../src/stores/task-board';
import type { IBoardActionResult } from '../../src/api/board';
import type { WritableComputedRef } from 'vue';

export interface IBoardMembersHarness {
  props: IBoardModalProps;
  state: { membersEdited: boolean; form: Required<IBoardForm> };
  boardMembers: WritableComputedRef<string[]>;
  handleSave: () => void;
  saved: IBoardForm[];
  stop: () => void;
}

export interface IBoardStoreHarness {
  currentProjectId: number;
  selectedBoardId: number;
  boards: ITaskBoardBoard[];
  boardsTotal: number;
  loadBoardData: (id: number) => Promise<IBoardActionResult>;
  reloadLoadedBoards: () => Promise<IBoardActionResult>;
  createBoard: (payload: IBoardForm) => Promise<IBoardActionResult>;
  updateBoard: (id: number, payload: IBoardForm) => Promise<IBoardActionResult>;
}
