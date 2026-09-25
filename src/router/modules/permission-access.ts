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

  // Сбой запроса не является отказом роли: отправляем на экран повторной попытки.
  if (!permissionsStore.isLoaded) {
    next(to.name === 'main' ? undefined : { name: 'main', replace: true });
    return;
  }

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
  showMessage(
    'Ограниченный доступ',
    'У вас нет доступа к данной странице',
    'w'
  );
  next({ name: 'main', replace: true });
};

export default permissionAccess;
