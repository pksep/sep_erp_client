import PATH_TO_SERVER from '@/utils/path';
import { isUnauthorizedError, Reqi } from '@pksep/reqi';

const serverApi = new Reqi(PATH_TO_SERVER + 'api', {
  credentials: 'include'
});

serverApi.on('error', async error => {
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
