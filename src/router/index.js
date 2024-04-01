import { nextTick } from 'vue';
import { createRouter, createWebHistory } from 'vue-router';
import { useStore } from 'vuex';
import { routes } from './routes';
import { isAuth } from './modules/auth';
import routesAcesses from './modules/role-acesses';
import { RouterSseEvents } from './modules/sse';

const router = createRouter({
  history: createWebHistory(process.env.BASE_URL),
  routes,
});

const routerSseEvents = new RouterSseEvents();
router.beforeEach(async (to, from, next) => {
  const store = useStore();
  routerSseEvents.setStore(store);
  routerSseEvents.removeListeners()
  await store.dispatch('loadRoleAccesses');

  isAuth(to, from, next, store);
  await routesAcesses(to, from, next, store);
});

router.afterEach(async (to) => {
  nextTick(() => (document.title = to?.name || 'NPO Автоматив'));

  routerSseEvents.updateListener();
});

export default router;
