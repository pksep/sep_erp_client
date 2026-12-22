import { useAuthStore } from '@/stores/auth';
import { showMessage } from '@/utils';
import { NavigationGuardNext, RouteLocationNormalized } from 'vue-router';
import permissionAccess from './permission-access';
import { requestClientGeolocation } from '@/telemetry/client-geolocation';

export async function isAuth(
  to: RouteLocationNormalized,
  from: RouteLocationNormalized,
  next: NavigationGuardNext
): Promise<void> {
  try {
    const auth = JSON.parse(localStorage.getItem('auth')) || false;

    if (!auth) {
      const authStore = useAuthStore();
      authStore.unAuth();

      if (to.name === 'mobile-login') {
        if (!sessionStorage.getItem('redirectUrl'))
          sessionStorage.setItem('redirectUrl', '/apps/');
        return next();
      }
      if (to.path === '/apps' || to.path.startsWith('/apps/')) {
        sessionStorage.setItem('redirectUrl', to.fullPath);
        return next({ name: 'mobile-login', replace: true });
      }

      if (to.path !== from.path) {
        sessionStorage.setItem('redirectUrl', to.fullPath);
        showMessage('', 'Пользователь не авторизирован', 'e');
        next('/');
      } else {
        next();
      }
    } else {
      if (to.name === 'mobile-login')
        return next({ name: 'mobile-apps', replace: true });
      await permissionAccess(to, from, next);

      // Запрос геопозиции после подтверждения сессии выполняется в фоне.
      if (typeof auth.id === 'number') {
        const activeAuthStore = useAuthStore();
        const sessionRevision = activeAuthStore._sessionRevision;

        void requestClientGeolocation(
          auth.id,
          () =>
            activeAuthStore.getAuth?.id === auth.id &&
            activeAuthStore._sessionRevision === sessionRevision
        );
      }
    }
  } catch (err) {
    console.error(err);
    next(false);
  }
}
