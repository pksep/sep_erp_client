import { showMessage } from '@/utils';
import { useAuthStore } from '@/stores/auth';
import { NavigationGuardNext, RouteLocationNormalized } from 'vue-router';
import { accessesFunction } from '@/utils/assets';

let rolesLoaded = false;
let authStore = null;

/**
 * Возвращает пользователя на предыдущую страницу без повторного перехода
 * на тот же маршрут.
 *
 * @param to Целевой маршрут.
 * @param from Предыдущий маршрут.
 * @param next Callback завершения navigation guard.
 */
const rejectNavigation = (
  to: RouteLocationNormalized,
  from: RouteLocationNormalized,
  next: NavigationGuardNext
): void => {
  // Возвращаемся назад только из уже разрешенного именованного маршрута.
  if (from.name && from.fullPath !== to.fullPath) {
    next(from.fullPath);
    return;
  }

  // На первой загрузке или self-navigation отменяем переход без redirect-loop.
  next(false);
};

/**
 * Проверяет доступ пользователя к целевому маршруту.
 *
 * @param to Целевой маршрут.
 * @param from Предыдущий маршрут.
 * @param next Callback завершения navigation guard.
 */
const routesAcesses = async (
  to: RouteLocationNormalized,
  from: RouteLocationNormalized,
  next: NavigationGuardNext
): Promise<void> => {
  if (!authStore) authStore = useAuthStore();

  if (!rolesLoaded) {
    try {
      // Пытаемся актуализировать права с сервера.
      await authStore.loadRoleAccesses();
    } catch (error) {
      // В dev разрешаем использовать права из сохраненной auth-сессии.
      console.warn(
        'Не удалось обновить права роли, используются сохраненные права:',
        error
      );
    }

    rolesLoaded = true;
  }

  // Ответ API имеет приоритет, но сохраненная сессия остается fallback для dev.
  const roleAccesses =
    authStore?.getRoleAccesses?.accesses ??
    authStore?.getAuth?.role?.accesses ??
    null;

  if (!roleAccesses) {
    rejectNavigation(to, from, next);
  } else {
    const hasAccess = accessesFunction(String(to.name ?? ''), roleAccesses);

    if (!hasAccess) {
      showMessage(
        'Ограниченный доступ',
        'У вас нет доступа к данной странице',
        'w'
      );
      rejectNavigation(to, from, next);
    } else {
      next();
    }
  }
};

export default routesAcesses;
