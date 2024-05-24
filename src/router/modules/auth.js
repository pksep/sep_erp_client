import { useAuthStore } from '@/stores/auth';
import { showMessage } from '../../js';

export function isAuth(to, from, next) {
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
