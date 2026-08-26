import type { ITask } from '@/views/TaskBoard/TaskCard.vue';

/** Группа подзадач, относящихся к одной колонке доски. */
export interface ISubtaskGroup {
  key: string;
  title: string;
  order: number;
  tasks: ITask[];
}
