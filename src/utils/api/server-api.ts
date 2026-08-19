import PATH_TO_SERVER from '@/utils/path';
import { isForbiddenError, isUnauthorizedError, Reqi } from '@pksep/reqi';
import { showForbiddenNotification } from '@/utils/api/forbidden-interceptor';

const serverApi = new Reqi(PATH_TO_SERVER + 'api', {
  credentials: 'include'
});

serverApi.on('error', async error => {
  // Типизированный перехват остаётся резервом для запросов вне window.fetch.
  if (isForbiddenError(error)) {
    showForbiddenNotification();
  }

  if (isUnauthorizedError(error)) {
    if (window.location.pathname === '/login') {
      return;
    }
    const { useAuthStore } = await import('@/stores/auth');
    const authStore = useAuthStore();
    authStore.unAuth();
    window.location.replace('/');
  }
});

export default serverApi;
