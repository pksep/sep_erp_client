import accessesFunction from '@/js/assets';
import { showMessage } from '@/js';
import { useAuthStore } from '@/stores/auth';
import { NavigationGuardNext, RouteLocationNormalized } from 'vue-router';

let rolesLoaded = false;
let authStore = null;
const routesAcesses = async (
  to: RouteLocationNormalized,
  from: RouteLocationNormalized,
  next: NavigationGuardNext
): Promise<void> => {
  if (!authStore) authStore = useAuthStore();
  if (!rolesLoaded) {
    await authStore.loadRoleAccesses();
    rolesLoaded = true;
  }

  const { accesses } = authStore.getRoleAccesses;
  if (!accesses) {
    next(from.path);
  } else {
    const hasAccess = accessesFunction(to.path, accesses);

    if (!hasAccess) {
      showMessage(
        'Ограниченный доступ',
        'У вас нет доступа к данной странице',
        'w'
      );
      next(from.path);
    } else {
      next();
    }
  }
};

export default routesAcesses;
