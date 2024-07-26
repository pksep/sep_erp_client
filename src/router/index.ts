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
import routesAcesses from '@/router/modules/role-acesses';
import { RouterSseEvents } from '@/router/modules/sse';
import { useAuthStore } from '@/stores/auth';
import { useSolidworksStore } from '@/stores/solidworks';

const router = createRouter({
  history: createWebHistory(process.env.BASE_URL),
  routes: routes as RouteRecordRaw[]
});

const routerSseEvents = new RouterSseEvents();
router.beforeEach(
  async (
    to: RouteLocationNormalized,
    from: RouteLocationNormalized,
    next: NavigationGuardNext
  ) => {
    const authStore = useAuthStore();
    routerSseEvents.setStore();

    nextTick(() => routerSseEvents.removeListeners());
    await authStore.loadRoleAccesses();

    // Если мы авторизированы в сторонних приложениях, но просим заново
    if (to.path === '/solidworks-oidc' && authStore.getAuth?.token) {
      const solidworksStore = useSolidworksStore();
      solidworksStore.redirectToSolidWorks(authStore.getAuth.token);
    }

    isAuth(to, from, next);
    await routesAcesses(to, from, next);
  }
);

router.afterEach(async (to: RouteLocationNormalized) => {
  nextTick(() => (document.title = String(to?.name) || 'NPO Автоматив'));

  routerSseEvents.updateListener();
});

export default router;
