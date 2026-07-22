import PATH_TO_SERVER from '@/utils/path';
import { isUnauthorizedError, Reqi } from '@pksep/reqi';
import { useRoute } from 'vue-router';

const serverApi = new Reqi(PATH_TO_SERVER + 'api', {
  credentials: 'include'
});

serverApi.on('error', async error => {
  if (isUnauthorizedError(error)) {
    const route = useRoute();

    if (route.name === 'login') {
      return;
    }
    const { useAuthStore } = await import('@/stores/auth');
    const authStore = useAuthStore();
    authStore.unAuth();
    window.location.replace('/');
  }
});

export default serverApi;
