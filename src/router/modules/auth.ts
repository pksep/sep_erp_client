import { useAuthStore } from '@/stores/auth';
import { showMessage } from '@/js';
import { NavigationGuardNext, RouteLocationNormalized } from 'vue-router';

export function isAuth(
  to: RouteLocationNormalized,
  from: RouteLocationNormalized,
  next: NavigationGuardNext
): void {
  try {
    const auth = JSON.parse(localStorage.getItem('auth')) || false;

    if (!auth) {
      const authStore = useAuthStore();
      authStore.unAuth();

      if (to.path !== from.path) {
        showMessage('', 'Пользователь не авторизирован', 'e');
        next('/');
      }
    }

    next();
  } catch (err) {
    console.error(err);
  }
}
