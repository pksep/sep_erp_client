import type { ITask } from '@/views/TaskBoard/TaskCard.vue';

/** Контекст расположения, с которым открывается конкретное окно задачи. */
export interface ITaskModalLocationContext {
  projectId: number | null;
  boardId: number | null;
  /** Необязательная колонка для подстановки при создании новой задачи. */
  columnId?: number | null;
}

/** Параметры открытия задачи поверх текущей страницы проекта. */
export interface ITaskModalOpenOptions {
  syncUrl?: boolean;
  refresh?: boolean;
  location?: ITaskModalLocationContext;
}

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
