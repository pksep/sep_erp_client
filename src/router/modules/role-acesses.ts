import { showMessage } from '@/utils';
import { useAuthStore } from '@/stores/auth';
import { NavigationGuardNext, RouteLocationNormalized } from 'vue-router';
import { accessesFunction } from '@/utils/assets';

let rolesLoaded = false;
let authStore = null;

const LOCAL_BOARD_ROUTE_NAMES = new Set(['main', 'projects', 'project']);

/**
 * Восстанавливает сохранённые права только для локального входа на доску.
 */
const restoreLocalBoardAccesses = (to: RouteLocationNormalized): void => {
  // Production всегда загружает актуальную карту ролей с ERP.
  if (
    !import.meta.env.DEV ||
    !LOCAL_BOARD_ROUTE_NAMES.has(String(to.name ?? '')) ||
    authStore?.getRoleAccesses?.accesses
  ) {
    return;
  }

  // Локальный клиент может использовать карту из уже сохранённой ERP-сессии.
  const cachedRole = authStore?.getAuth?.role;
  if (cachedRole?.accesses) {
    authStore.setRoleAccesses(cachedRole);
    rolesLoaded = true;
  }
};

/**
 * Завершает неполную сессию и переводит пользователя на авторизацию без redirect-цикла.
 */
const redirectToAuthorization = (
  to: RouteLocationNormalized,
  next: NavigationGuardNext
): void => {
  // После очистки сессии следующая успешная авторизация должна загрузить роли заново.
  rolesLoaded = false;
  authStore?.unAuth();

  if (to.path === '/') {
    // Текущий корневой маршрут уже подходит для показа формы входа.
    next();
    return;
  }

  // После входа пользователь сможет вернуться к исходной странице.
  sessionStorage.setItem('redirectUrl', to.fullPath);
  next('/');
};

/**
 * Проверяет доступ к маршруту и гарантирует единственное завершение навигации.
 */
const routesAcesses = async (
  to: RouteLocationNormalized,
  from: RouteLocationNormalized,
  next: NavigationGuardNext
): Promise<void> => {
  if (!authStore) authStore = useAuthStore();

  // Локальная доска не должна блокироваться повторным запросом уже сохранённых прав.
  restoreLocalBoardAccesses(to);

  if (!rolesLoaded) {
    try {
      await authStore.loadRoleAccesses();
      rolesLoaded = true;
    } catch {
      // Ошибка обновления ролей означает, что текущую сессию нельзя продолжить безопасно.
      redirectToAuthorization(to, next);
      return;
    }
  }

  if (!authStore?.getRoleAccesses?.accesses) {
    // Не перенаправляем маршрут на него же: показываем авторизацию вместо цикла.
    redirectToAuthorization(to, next);
    return;
  } else {
    const hasAccess = accessesFunction(
      String(to.name ?? ''),
      authStore.getRoleAccesses.accesses
    );

    if (!hasAccess) {
      showMessage(
        'Ограниченный доступ',
        'У вас нет доступа к данной странице',
        'w'
      );
      // Возвращаемся только на действительно другой маршрут, иначе отменяем переход.
      if (from.fullPath && from.fullPath !== to.fullPath) {
        next(from.fullPath);
      } else {
        next(false);
      }
    } else {
      next();
    }
  }
};

export default routesAcesses;
