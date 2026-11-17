import type { ITaskBoardTask } from '../../src/stores/task-board';

export interface ITaskCountSnapshotHarness {
  mapTask(task: Record<string, unknown>): ITaskBoardTask;
  mergeTaskSnapshot(
    target: ITaskBoardTask,
    source: ITaskBoardTask
  ): ITaskBoardTask;
}
