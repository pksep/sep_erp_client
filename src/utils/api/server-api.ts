import PATH_TO_SERVER from '@/utils/path';
import { isUnauthorizedError, Reqi } from '@pksep/reqi';

const serverApi = new Reqi(PATH_TO_SERVER + 'api', {
  credentials: 'include'
});

serverApi.request.use(request => {
  const user = localStorage.getItem('auth')
    ? JSON.parse(localStorage.getItem('auth'))
    : null;

  const id = user?.id || null;

  if (id) {
    request.headers.set('user-id', `${id}`);
  }
  return request;
});

serverApi.on('error', async error => {
  if (isUnauthorizedError(error)) {
    const { useAuthStore } = await import('@/stores/auth');
    const authStore = useAuthStore();
    authStore.unAuth();
    window.location.replace('/');
  }
});

export default serverApi;
