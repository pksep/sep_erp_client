import { Reqi } from '@pksep/reqi';
import { withAuthGuard } from '@/utils/api/with-auth-guard';

const NOTIFICATION_SERVICE_URL =
  import.meta.env.VITE_NOTIFICATION_SERVICE_URL || 'http://localhost:3001';

const notificationApi = new Reqi(NOTIFICATION_SERVICE_URL + '/api', {
  credentials: 'include'
});

notificationApi.request.use(request => {
  const user = localStorage.getItem('auth')
    ? JSON.parse(localStorage.getItem('auth'))
    : null;

  const token = user?.token || null;

  if (token) {
    request.headers.set('Authorization', `Bearer ${token}`);
  }

  return request;
});

withAuthGuard(notificationApi);

export default notificationApi;
