import type {
  IProjectTaskPermissions,
  ITaskPermissionRules,
  TProjectTaskMoveDirection,
  TProjectTaskRole
} from '../interface/project-task-permissions';
import type { ITaskFieldIdentity } from '../interface/task-field-permissions';

const taskRoles: readonly TProjectTaskRole[] = [
  'assignee',
  'responsible',
  'controller',
  'otherMember'
];

/** Определяет роли текущего пользователя в уже доступной ему задаче. */
export function getProjectTaskRoles(
  task: ITaskFieldIdentity | null | undefined,
  userId: string | null
): TProjectTaskRole[] {
  if (!task?.id || !userId) return [];
  const roles: TProjectTaskRole[] = [];
  const creatorId = task.createdById;

  if (
    task.controllerIds?.includes(userId) ||
    (task.controllerIds === undefined &&
      typeof creatorId === 'number' &&
      Number.isSafeInteger(creatorId) &&
      creatorId > 0 &&
      String(creatorId) === userId)
  ) {
    roles.push('controller');
  }
  if (task.responsibleIds?.includes(userId)) roles.push('responsible');
  if (task.assigneeIds.includes(userId)) roles.push('assignee');

  return roles.length ? roles : ['otherMember'];
}

/** Одной роли достаточно для разрешения направления. Пустой список запрещает перенос. */
export function canMoveProjectTask(
  permissions: ITaskPermissionRules | null | undefined,
  roles: TProjectTaskRole[],
  direction: TProjectTaskMoveDirection,
  columnId: number
): boolean {
  return roles.some(role => {
    const columns = permissions?.[role]?.[direction];

    if (columns === undefined) return role !== 'otherMember';

    return columns === null || columns.includes(columnId);
  });
}

/** Новый список разрешает создание во всей области, старые ограничения сохраняются до замены. */
export function canCreateProjectTask(
  permissions: ITaskPermissionRules | null | undefined,
  actorId: string | null,
  columnId: number
): boolean {
  if (permissions?.createUserIds != null) {
    return (
      actorId != null && permissions.createUserIds.includes(Number(actorId))
    );
  }

  const rules = permissions?.createRules;

  return (
    rules == null ||
    (!!actorId &&
      rules.some(
        rule =>
          rule.userIds.includes(Number(actorId)) &&
          rule.columnIds.includes(columnId)
      ))
  );
}

/** Находит отдельные правила доски или оставляет общие настройки проекта. */
export function getTaskPermissionsForBoard(
  permissions: IProjectTaskPermissions | null | undefined,
  boardId: number | null | undefined
): ITaskPermissionRules | null {
  return (
    permissions?.boards?.find(board => board.boardId === boardId) ??
    permissions ??
    null
  );
}

/** Убирает значения по умолчанию из одного набора разрешений. */
export function normalizeTaskPermissionRules(
  permissions: ITaskPermissionRules | null | undefined
): ITaskPermissionRules | null {
  if (!permissions) return null;
  const result: ITaskPermissionRules = {};

  for (const role of taskRoles) {
    const rule = permissions[role];
    if (!rule) continue;
    const normalized = {
      ...(rule.moveFromColumnIds === undefined ||
      (rule.moveFromColumnIds === null && role !== 'otherMember')
        ? {}
        : { moveFromColumnIds: rule.moveFromColumnIds }),
      ...(rule.moveToColumnIds === undefined ||
      (rule.moveToColumnIds === null && role !== 'otherMember')
        ? {}
        : { moveToColumnIds: rule.moveToColumnIds }),
      ...(rule.canEditAttributes == null ||
      rule.canEditAttributes === (role === 'controller')
        ? {}
        : { canEditAttributes: rule.canEditAttributes })
    };
    if (Object.keys(normalized).length) result[role] = normalized;
  }
  if (permissions.createUserIds != null)
    result.createUserIds = permissions.createUserIds;
  else if (permissions.createRules != null)
    result.createRules = permissions.createRules;

  return Object.keys(result).length ? result : null;
}

/** Сохраняет даже пустое исключение доски: оно означает системные значения. */
export function normalizeProjectTaskPermissions(
  permissions: IProjectTaskPermissions | null | undefined
): IProjectTaskPermissions | null {
  const project = normalizeTaskPermissionRules(permissions);
  const boards = permissions?.boards?.map(board => ({
    boardId: board.boardId,
    ...normalizeTaskPermissionRules(board)
  }));

  return boards?.length ? { ...project, boards } : project;
}

/** Показывает общие настройки применительно к колонкам выбранной доски. */
export function permissionRulesForBoardEditor(
  permissions: IProjectTaskPermissions | null,
  columns: ReadonlySet<number>
): ITaskPermissionRules | null {
  const project = normalizeTaskPermissionRules(permissions);
  if (!project) return null;

  for (const role of taskRoles) {
    const rule = project[role];
    if (!rule) continue;

    project[role] = {
      ...rule,
      ...(rule.moveFromColumnIds
        ? {
            moveFromColumnIds: rule.moveFromColumnIds.filter(id =>
              columns.has(id)
            )
          }
        : {}),
      ...(rule.moveToColumnIds
        ? {
            moveToColumnIds: rule.moveToColumnIds.filter(id => columns.has(id))
          }
        : {})
    };
  }

  if (project.createRules) {
    project.createRules = project.createRules
      .map(rule => ({
        ...rule,
        columnIds: rule.columnIds.filter(id => columns.has(id))
      }))
      .filter(rule => rule.columnIds.length > 0);
  }

  return project;
}

/** Убирает выбывших участников из правил проекта и отдельных досок. */
export function restrictTaskPermissionMembers(
  permissions: IProjectTaskPermissions,
  members: ReadonlySet<string>
): IProjectTaskPermissions {
  const restrict = <T extends ITaskPermissionRules>(scope: T): T => ({
    ...scope,
    ...(scope.createUserIds != null
      ? {
          createUserIds: scope.createUserIds.filter(id =>
            members.has(String(id))
          )
        }
      : {}),
    ...(scope.createRules != null
      ? {
          createRules: scope.createRules
            .map(rule => ({
              ...rule,
              userIds: rule.userIds.filter(id => members.has(String(id)))
            }))
            .filter(rule => rule.userIds.length)
        }
      : {})
  });

  return {
    ...restrict(permissions),
    ...(permissions.boards ? { boards: permissions.boards.map(restrict) } : {})
  };
}
