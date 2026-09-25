import { nextTick } from 'vue';
import {
  createRouter,
  createWebHistory,
  NavigationGuardNext,
  RouteLocationNormalized,
  RouteRecordRaw
} from 'vue-router';
import { routes } from '@/router/routes';
import { isAuth } from '@/router/modules/auth';
import { useAuthStore } from '@/stores/auth';
import { showMessage } from '@/utils';
import useTablesStore from '@/stores/tables';
import { isServerUnavailable } from '@/utils/api/server-availability';

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: routes as RouteRecordRaw[]
});

const CHAT_URL = import.meta.env.VITE_CHAT_URL;
const CHAT_SERVER_URL = import.meta.env.VITE_CHAT_SERVER_URL;

const buildRedirectUrl = (redirect: string, token: string) => {
  const url = new URL(redirect, window.location.origin);

  url.searchParams.set('token', token);

  if (
    CHAT_SERVER_URL &&
    new URL(CHAT_URL, window.location.origin).origin === url.origin
  ) {
    url.searchParams.set('organization', CHAT_SERVER_URL);
  }

  return url.toString();
};

router.beforeEach(
  async (
    to: RouteLocationNormalized,
    from: RouteLocationNormalized,
    next: NavigationGuardNext
  ) => {
    const authStore = useAuthStore();
    try {
      // Экран недоступности доступен без профиля и матрицы разрешений.
      if (to.name === 'server-unavailable') {
        next();
        return;
      }

      const redirect = to.query.redirect as string | undefined;
      const token = authStore.getAuth?.token;

      if (redirect && token) {
        window.location.href = buildRedirectUrl(redirect, token);
        return next(false);
      }

      // Динамический title страницы проекта для хлебных крошек
      if (to.name === 'project' && to.query.title) {
        to.meta.title = to.query.title as string;
      }

      await isAuth(to, from, next);
    } catch (e) {
      showMessage('', e?.message || 'Ошибка перехода между страницами', 'e');
      return next(false);
    }
  }
);

router.afterEach(async (to: RouteLocationNormalized) => {
  const title = to.meta.title || to.name;
  nextTick(() => (document.title = String(title) || 'NPO Автоматив'));
});

router.isReady().then(async () => {
  // Во время недоступности ERP конфигурация таблиц не нужна.
  if (router.currentRoute.value.name === 'server-unavailable') return;

  const tablesStore = useTablesStore();
  try {
    await tablesStore.getConfigTables();
  } catch (error) {
    if (!isServerUnavailable()) {
      showMessage('', error.message, 'e');
    }
  }
});

export default router;
