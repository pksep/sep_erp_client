import { showMessage } from '@/utils';
import { useAuthStore } from '@/stores/auth';
import { NavigationGuardNext, RouteLocationNormalized } from 'vue-router';
import { accessesFunction } from '@/utils/assets';

let rolesLoaded = false;
let authStore = null;

/**
 * Флаг проверки ролевого доступа.
 *
 * В production проверка включена всегда. Отключение разрешено только
 * в локальном dev-режиме явным значением `false`.
 */
const IS_ROLE_ACCESS_CONTROL_ENABLED =
  !import.meta.env.DEV ||
  import.meta.env.VITE_ROLE_ACCESS_CONTROL_ENABLED !== 'false';

/**
 * Возвращает пользователя на безопасную страницу без abort или redirect-loop.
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
  // После успешной навигации возвращаем пользователя на предыдущий маршрут.
  const fallbackPath = from.name ? from.fullPath : '/';

  // Корневой маршрут должен завершить начальную навигацию без rejected Promise.
  if (fallbackPath === to.fullPath) {
    next();
    return;
  }

  // На первой загрузке закрытого маршрута возвращаем пользователя на главную.
  next(fallbackPath);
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
  // В локальном dev-режиме разрешаем работать без сервиса ролевых прав.
  if (!IS_ROLE_ACCESS_CONTROL_ENABLED) {
    next();
    return;
  }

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
