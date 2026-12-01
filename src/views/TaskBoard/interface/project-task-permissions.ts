/** Список колонок для настроек без карточек задач. */
export interface IProjectBoardColumnCatalog {
  id: number;
  title: string;
  columns: { id: number; title: string }[];
}

export type TProjectTaskRole =
  | 'assignee'
  | 'responsible'
  | 'controller'
  | 'otherMember';

export type TProjectTaskMoveDirection = 'moveToColumnIds' | 'moveFromColumnIds';

export interface IProjectTaskPermissionSettingsProps {
  dataTestid: string;
  loading: boolean;
  columns: { key: string; value: string }[];
  users: { key: string; value: string }[];
}

export interface IProjectTaskRoleRule {
  /** null разрешает все колонки. Для участника без роли отсутствие поля запрещает перенос. */
  moveToColumnIds?: number[] | null;
  moveFromColumnIds?: number[] | null;
  canEditAttributes?: boolean | null;
}

export interface IProjectTaskCreationRule {
  userIds: number[];
  columnIds: number[];
}

export interface ITaskPermissionRules
  extends Partial<Record<TProjectTaskRole, IProjectTaskRoleRule | null>> {
  createUserIds?: number[] | null;
  createRules?: IProjectTaskCreationRule[] | null;
}

export interface IBoardTaskPermissionRules extends ITaskPermissionRules {
  boardId: number;
}

export interface IProjectTaskPermissions extends ITaskPermissionRules {
  boards?: IBoardTaskPermissionRules[] | null;
}
