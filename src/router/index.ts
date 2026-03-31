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
import { RouterSseEvents } from '@/router/modules/sse';
import { useAuthStore } from '@/stores/auth';
import { showMessage } from '@/utils';
import useTablesStore from '@/stores/tables';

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

router.beforeEach((to, from, next) => {
  if (to.name === 'Редактировать Технику|Инвентарь') {
    const copy = to.params.copy;
    const newRouteName =
      copy === 'true'
        ? 'Редактировать Технику (Копия)'
        : 'Редактировать Технику';

    // You can change the title dynamically or adjust route metadata
    document.title = newRouteName; // For example, change the page title

    // Optionally, store the updated route name in the `meta` or `state`
    to.meta.routeName = newRouteName;
  }

  next();
});

const routerSseEvents = new RouterSseEvents();
router.beforeEach(
  async (
    to: RouteLocationNormalized,
    from: RouteLocationNormalized,
    next: NavigationGuardNext
  ) => {
    const authStore = useAuthStore();
    try {
      routerSseEvents.setStore();

      nextTick(() => routerSseEvents.removeListeners());
      await authStore.loadRoleAccesses();

      const redirect = to.query.redirect as string | undefined;
      const token = authStore.getAuth?.token;

      if (redirect && token) {
        window.location.href = buildRedirectUrl(redirect, token);
      }

      await isAuth(to, from, next);
    } catch (e) {
      showMessage('', e.message, 'e');
      setTimeout(() => {
        authStore.unAuth();
      }, 1000);
    }
  }
);

router.afterEach(async (to: RouteLocationNormalized) => {
  const title = to.meta.title || to.name;
  nextTick(() => (document.title = String(title) || 'NPO Автоматив'));

  routerSseEvents.updateListener();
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
