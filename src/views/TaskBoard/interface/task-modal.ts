import type { ITask } from '@/views/TaskBoard/TaskCard.vue';

/** Группа подзадач, относящихся к одной колонке доски. */
export interface ISubtaskGroup {
  key: string;
  title: string;
  order: number;
  tasks: ITask[];
}

/** Краткие данные корневой задачи для выбора нового родителя. */
export interface ITaskParentOption {
  id: number;
  taskNumber: number;
  title: string;
  parentTaskId: number | null;
}
