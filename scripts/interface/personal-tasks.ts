import type { EffectScope, ComputedRef, Ref } from 'vue';
import type {
  IPersonalTaskList,
  IPersonalTaskPage,
  IPersonalTaskItem,
  IPersonalTaskQuery
} from '../../src/views/TaskBoard/interface/personal-task';

export interface IPersonalTasksHarness {
  list: IPersonalTaskList;
  auth: { _sessionRevision: number };
  board: { taskSnapshotRevision: number; columnCatalogRevision: number };
  route: { query: { task?: string } };
  query: Ref<IPersonalTaskQuery>;
  requests: (IPersonalTaskQuery & {
    scope: string;
    offset: number;
  })[];
  resolve: (page: IPersonalTaskPage, ok?: boolean) => void;
  errors: string[];
  unmount: () => void;
  scope: EffectScope;
}

export interface IPersonalTasksSectionHarness {
  visibleItems: ComputedRef<IPersonalTaskItem[]>;
}
