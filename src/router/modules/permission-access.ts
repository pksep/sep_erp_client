import { showMessage } from '@/utils';
import { usePermissionsStore } from '@/stores/permissions';
import { NavigationGuardNext, RouteLocationNormalized } from 'vue-router';

/** Проверяет право перехода по маршруту через нормализованную матрицу. */
const permissionAccess = async (
  to: RouteLocationNormalized,
  _from: RouteLocationNormalized,
  next: NavigationGuardNext
): Promise<void> => {
  const permissionsStore = usePermissionsStore();
  // Права загружаются один раз и повторно используются в текущей сессии.
  await permissionsStore.loadPermissions();

  // Главная страница всегда доступна и служит безопасной точкой возврата.
  if (to.name === 'main') {
    next();
    return;
  }

  // Маршрут без зарегистрированного требования остаётся доступным.
  if (permissionsStore.canRequirement(to.meta.permission)) {
    next();
    return;
  }

  // Запрещённый прямой переход возвращает пользователя на главную страницу.
  if (permissionsStore.isLoaded) {
    showMessage(
      'Ограниченный доступ',
      'У вас нет доступа к данной странице',
      'w'
    );
  } else {
    showMessage(
      'Ошибка',
      'Не удалось загрузить права доступа. Попробуйте ещё раз.',
      'e'
    );
  }
  const fallback = to.path.startsWith('/apps/') ? 'mobile-apps' : 'main';
  next({ name: fallback, replace: true });
};

export default permissionAccess;
