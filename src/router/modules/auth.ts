import { useAuthStore } from '@/stores/auth';

export function isAuth(): void {
  try {
    const auth = JSON.parse(localStorage.getItem('auth')) || false;

    if (!auth) {
      const authStore = useAuthStore();
      authStore.unAuth();
    }
  } catch (err) {
    console.error(err);
  }
}
