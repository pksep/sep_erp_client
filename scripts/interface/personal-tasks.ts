import type { EffectScope, ComputedRef, Ref } from 'vue';
import type { TColumnStatus } from '../../src/views/TaskBoard/interface/column-status';
import type {
  IPersonalTaskList,
  IPersonalTaskPage,
  IPersonalTaskItem
} from '../../src/views/TaskBoard/interface/personal-task';

export interface IPersonalTasksHarness {
  list: IPersonalTaskList;
  auth: { _sessionRevision: number };
  status: Ref<TColumnStatus | null>;
  requests: { scope: string; offset: number; columnStatus?: TColumnStatus }[];
  resolve: (page: IPersonalTaskPage, ok?: boolean) => void;
  errors: string[];
  unmount: () => void;
  scope: EffectScope;
}

export interface IPersonalTasksSectionHarness {
  visibleItems: ComputedRef<IPersonalTaskItem[]>;
}
