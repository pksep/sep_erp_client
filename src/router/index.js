import { nextTick } from 'vue';
import { createRouter, createWebHistory } from 'vue-router';
import { routes } from './routes';
import { isAuth } from './modules/auth';
import routesAcesses from './modules/role-acesses';
import { RouterSseEvents } from './modules/sse';
import { useAuthStore } from '@/stores/auth';
import { useSolidworksStore } from '@/stores/solidworks';

const router = createRouter({
  history: createWebHistory(process.env.BASE_URL),
  routes
});

const routerSseEvents = new RouterSseEvents();
router.beforeEach(async (to, from, next) => {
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
});

router.afterEach(async to => {
  nextTick(() => (document.title = to?.name || 'NPO Автоматив'));

  routerSseEvents.updateListener();
});

export default router;
