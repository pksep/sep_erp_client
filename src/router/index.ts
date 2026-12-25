import { setRoutePageTitle } from '@/extensions/use-page-title';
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
import { installActiveErpCard } from './modules/active-erp-card';
import useTablesStore from '@/stores/tables';
import { installPageLoader } from '@/extensions/loader/use-page-loader';

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: routes as RouteRecordRaw[]
});

// Подключаем Loader раньше авторизации и загрузки первого компонента маршрута.
installPageLoader(router);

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
      await authStore.loginLocalDevelopment();

      const redirect = to.query.redirect as string | undefined;
      const token = authStore.getAuth?.token;

      if (
        redirect &&
        token &&
        !to.matched.some(record => record.name === 'mobile-app-shell')
      ) {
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

// Отслеживаем только завершённые переходы после штатной авторизации.
installActiveErpCard(router);

router.afterEach(async (to: RouteLocationNormalized) => {
  const title = to.meta.title || to.name;
  setRoutePageTitle(title ? String(title) : 'NPO Автоматив');
});

router.isReady().then(async () => {
  const tablesStore = useTablesStore();
  try {
    await tablesStore.getConfigTables();
  } catch (error) {
    showMessage('', error.message, 'e');
  }
});

export default router;
