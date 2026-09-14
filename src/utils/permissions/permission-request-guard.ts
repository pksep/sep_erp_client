import { usePermissionsStore } from '@/stores/permissions';
import type { TPermissionPolicy } from '@/stores/interfaces/permissions/interface';
import { showForbiddenNotification } from '@/utils/api/forbidden-interceptor';
import type { IPermissionAwareApiResult } from '@/utils/permissions/interface/permission-request-guard.interface';

const PERMISSION_DENIED_MESSAGE =
  'Доступ запрещён. У текущей роли недостаточно разрешений для выполнения этого действия.';

/**
 * Возвращает локальный ответ 403, если роль не разрешает отправку запроса.
 * @param permission Политика разрешений для вызываемого API-действия.
 * @returns `null` для разрешённого вызова либо совместимый ответ с ошибкой 403.
 */
export const guardPermissionRequest = <T>(
  permission: TPermissionPolicy
): IPermissionAwareApiResult<T> | null => {
  // Используем тот же store, на котором основаны маршруты и disabled-состояния.
  const permissionsStore = usePermissionsStore();
  if (permissionsStore.canRequirement(permission)) return null;

  // Локальный отказ выглядит для пользователя так же, как серверный ответ 403.
  showForbiddenNotification();
  return {
    ok: false,
    status: 403,
    data: { message: PERMISSION_DENIED_MESSAGE } as T
  };
};
