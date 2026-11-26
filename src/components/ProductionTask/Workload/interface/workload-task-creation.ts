import type { ComputedRef, Ref } from 'vue';
import type { IBoardUserOption } from '@/stores/task-board-projects';
import type { ITaskSavePayload } from '@/views/TaskBoard/ModalTask.vue';
import type { IWorkloadResource, IWorkloadTaskLocation } from './index';

/** Общий сценарий создания задачи из строки загрузки исполнителя. */
export interface IWorkloadTaskCreation {
  hasOpenedTaskModal: Ref<boolean>;
  isTaskModalOpen: Ref<boolean>;
  isTaskSaving: Ref<boolean>;
  initialTaskLocation: Ref<IWorkloadTaskLocation | null>;
  initialAssigneeIds: Ref<string[]>;
  taskUsers: ComputedRef<IBoardUserOption[]>;
  openTaskModal: (executer: IWorkloadResource) => Promise<void>;
  closeTaskModal: () => void;
  createTask: (payload: ITaskSavePayload) => Promise<void>;
}
