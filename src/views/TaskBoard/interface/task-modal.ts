import type { ITask } from '@/views/TaskBoard/TaskCard.vue';
import type { ITaskLocationOption } from './task-location';

/** Подписи текущего расположения без загрузки каталогов недоступного проекта. */
export interface ITaskReadOnlyContext {
  project: ITaskLocationOption;
  board: ITaskLocationOption;
  column: ITaskLocationOption;
  parentTask?: ITaskParentOption;
}

/** Контекст расположения, с которым открывается конкретное окно задачи. */
export interface ITaskModalLocationContext {
  projectId: number | null;
  boardId: number | null;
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
  columnId: number | null;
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
