import type { EffectScope, ComputedRef } from 'vue';
import type {
  IPersonalTaskList,
  IPersonalTaskPage,
  IPersonalTaskItem
} from '../../src/views/TaskBoard/interface/personal-task';

export interface IPersonalTasksHarness {
  list: IPersonalTaskList;
  auth: { _sessionRevision: number };
  requests: { scope: string; offset: number }[];
  resolve: (page: IPersonalTaskPage, ok?: boolean) => void;
  errors: string[];
  unmount: () => void;
  scope: EffectScope;
}

export interface IPersonalTasksSectionHarness {
  visibleItems: ComputedRef<IPersonalTaskItem[]>;
}
