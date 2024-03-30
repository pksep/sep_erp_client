import { nextTick } from 'vue';
import { createRouter, createWebHistory } from 'vue-router';
import { useStore } from 'vuex';
import { routes } from './routes';
import { isAuth } from './modules/auth';
import routesAcesses from './modules/role-acesses';

const router = createRouter({
  history: createWebHistory(process.env.BASE_URL),
  routes,
});

router.beforeEach(async (to, from, next) => {
  const store = useStore();

  isAuth(to, from, next, store);

  await store.dispatch('loadRoleAccesses');
  await routesAcesses(to, from, next, store);
});

router.afterEach(async (to) => {
  nextTick(() => (document.title = to?.name || 'NPO Автоматив'));
});

export default router;