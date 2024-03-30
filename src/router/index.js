import { nextTick } from 'vue';
import { createRouter, createWebHistory } from 'vue-router';
import { useStore } from 'vuex';

import { ReqSse } from '../js/req';
import accessesFunction from '../js/assets';
import { showMessage } from '../js';
import { v4 } from 'uuid';
import { routes } from './routes';

const router = createRouter({
  history: createWebHistory(process.env.BASE_URL),
  routes,
});

let eventSSEListeners = [];
let users = [];
let rolesLoaded = false;

router.beforeEach(() => {
  const store = useStore();
  store.commit('removeAllUserActionNotified');
  store.commit('removeAllSseNotified');

  for (const el of eventSSEListeners) {
    el.close();
  }

  eventSSEListeners = [];
});

router.beforeEach(async (to, from, next) => {
  const store = useStore();

  if (!rolesLoaded) {
    await store.dispatch('loadRoleAccesses');
    rolesLoaded = true;
  }

  const roleAccesses = store.getters.getRoleAccesses;

  if (!roleAccesses?.accesses) {
    return;
  }
  console.log('acesses', roleAccesses);
  const hasAccess = accessesFunction(to.path, roleAccesses.accesses);
  if (Boolean(hasAccess)) {
    next();
  } else {
    showMessage(
      'Ограниченный доступ',
      'У вас нет доступа к данной странице',
      'w',
    );
  }
});

router.afterEach(async (to) => {
  nextTick(() => (document.title = to?.name || 'NPO Автоматив'));

  const store = useStore();

  if (!users.length)
    users = await store.dispatch('getAllUsers', {
      light: true,
      checked_caсhе: true,
    });

  const watchPaths = matchPathActNotified(to.path); // Очшиаем стейт и старый слушатель и активируем новый слушатель.
  if (watchPaths && watchPaths.length) {
    for (const wp of watchPaths) {
      const el = createWatchSSEvent(wp, store, users);
      if (el) eventSSEListeners.push(el);
    }
  }
});

export default router;

function createWatchSSEvent(wp, store, users) {
  if (!wp) return null;
  const el = ReqSse(wp);

  el.onmessage = ({ data }) => {
    if (!data || typeof data !== 'string') return;

    try {
      const { message, user_id } = JSON.parse(data);
      if (!user_id || !message) return;

      for (const item of users) {
        if (item.id != user_id) continue;

        store.commit('addSSeNotified', {
          message,
          login: item?.login,
          id: v4(),
        });
        break;
      }
    } catch (err) {
      console.error(err);
    }
  };

  return el;
}

/**
 * Если перешли по пути ... подписываемся на события ...
 * @param {*} path
 * @returns
 */
const matchPathActNotified = (path) => {
  const watchingPaths = [];

  switch (path) {
    // ----- Deficits
    case '/deficitizd':
      watchingPaths.push('api/sclad/sse-deficit');
      break;
    case '/deficitcbed':
      watchingPaths.push('api/sclad/sse-deficit');
      break;
    case '/deficitdetal':
      watchingPaths.push('api/sclad/sse-deficit-detal');
      break;
    // ----- Workings
    case '/metalloworking':
      watchingPaths.push('api/metaloworking/sse-metalloworking');
      break;
    case '/metalloworkingsclad':
      watchingPaths.push('api/metaloworking/sse-metalloworking');
      break;
    case '/assembly':
      watchingPaths.push('api/assemble/sse-assembly');
      break;
    case '/assemblysclad':
      watchingPaths.push('api/assemble/sse-assembly');
      break;
    case '/completcbed':
      watchingPaths.push('api/assemble/sse-cbed-kit');
      break;
    case '/complectizd':
      watchingPaths.push('api/assemble/sse-product-kit');
      break;
    case '/complect_kit':
      watchingPaths.push('api/assemble/sse-complect-kit');
      break;
  }

  return watchingPaths;
};
