<template>
  <div class="main-layout">
    <div class="main-layout__page-loader" :class="classPageLoader"></div>

    <PushNotification :is-not-app="state.renderApplication" />
    <div v-if="state.renderApplication" id="nav">
      <HeadersNav @exit="unAuth" />
      <MenuItem :active-menu="activeMenu" />
      <UserActionNotificationsVue />
      <div
        class="main-layout__content container"
        :class="{
          container__large: state.isCollapsed,
          'main-layout__content--projects': route.name === 'projects'
        }"
      >
        <YBreadCrumbs
          v-if="breadcrumbs"
          :key="route.path"
          :items="breadcrumbs"
          @click="routesSelect"
        />
        <router-view />
      </div>
    </div>
    <template v-if="!state.renderApplication">
      <Authorization />
    </template>
  </div>
</template>

<script setup lang="ts">
import '@/assets/style/style.css';
import HeadersNav from '@/UI/HeaderNav.vue';
import MenuItem from '@/components/MenuLeft.vue';
import Authorization from '@/views/Authorization';
import UserActionNotificationsVue from '@/UI/UserActionNotifications.vue';
import PushNotification from '@/UI/NotificationPortal.vue';
import { useAuthStore } from '@/stores/auth';
import { useGlobalStore } from '@/stores/global';
import { useNavigationStore } from '@/stores/navigation';
import { BreadcrumbsType } from '@/UI/types/breadcrumbs';

import { computed, reactive } from 'vue';
import { RouteLocation, useRoute, useRouter } from 'vue-router';
import usePageLoader from '@/extensions/loader/use-page-loader';
import { useCentralSessionHeartbeat } from '@/extensions/use-central-session-heartbeat';
import { useProductionRecalculationNotification } from '@/extensions/use-production-recalculation-notification';

const authStore = useAuthStore();

useCentralSessionHeartbeat();

const route = useRoute();
const router = useRouter();
const navigationStore = useNavigationStore();
const globalStore = useGlobalStore();

// Родительский маршрут охватывает все подразделы, включая общие онлайн-табло.
const isRecalculationNotificationEnabled = computed(
  () =>
    Boolean(authStore.getAuth) &&
    route.matched.some(record =>
      ['/production', '/sclad'].includes(record.path)
    )
);

useProductionRecalculationNotification(isRecalculationNotificationEnabled);

const { isLoaded, isLoading } = usePageLoader();

const state = reactive({
  renderApplication: computed(() => authStore.getAuth),
  isCollapsed: computed(() => globalStore.getCollapsedMenu)
});

const breadcrumbs = computed<BreadcrumbsType>(() => getBreadCrumbs(route));
const activeMenu = computed<string>(() =>
  breadcrumbs.value.length > 0 ? breadcrumbs.value[1]?.path : '/'
);

const classPageLoader = computed(() => [
  {
    'main-layout__page-loader_loading': isLoading.value,
    'main-layout__page-loader_loaded': isLoaded.value
  }
]);

const getBreadCrumbs = (route: RouteLocation): BreadcrumbsType => {
  const routesWithBreadcrumbs = route.matched.filter(m => m.meta?.title);

  const firstItem = {
    title: 'Главная',
    path: '/'
  };
  if (route.path === '/') {
    const defaultItem = [firstItem];
    return defaultItem;
  }

  const items = routesWithBreadcrumbs.map(route => ({
    title: route.meta.title,
    path: route.path
  }));

  if (route.name === 'actions' && route.query.fromSettings === 'true') {
    items.unshift({
      title: 'Настройки',
      path: '/settings'
    });
  }

  const result = [firstItem, ...items];
  navigationStore.setCacheBreadcrumbs(result);

  return result;
};

const routesSelect = item => {
  router.push(item);
};

const unAuth = () => authStore.logout();
</script>

<style scoped>
.main-layout__content {
  margin-left: 230px;
  min-width: 0;
  transition: margin-left 0.3s;
}

.main-layout__content.container__large {
  margin-left: 60px;
}

/* Только список проектов: свободную высоту делят панели с внутренней прокруткой. */
.main-layout__content--projects {
  display: flex;
  flex-direction: column;
  box-sizing: border-box;
  height: calc(100dvh - 40px);
  min-height: 0;
  overflow: hidden;
}

.main-layout__content--projects > :deep(.bread-crumbs-yui-kit) {
  flex-shrink: 0;
}

.main-layout__page-loader {
  position: fixed;
  top: 0;
  left: 0;
  width: 100vw;
  height: 3px;
  background-color: transparent;
  transition: background-color 0.3s ease;
  z-index: 9999;
}

.main-layout__page-loader::after {
  content: '';
  position: absolute;
  top: 0;
  left: 0;
  width: 0%;
  height: 100%;
  opacity: 0;
  background-color: var(--text-brand);
}

.main-layout__page-loader.main-layout__page-loader_loading::after {
  opacity: 1;
  width: 70%;
  animation: loading 2s linear;
}

.main-layout__page-loader.main-layout__page-loader_loaded::after {
  opacity: 1;
  width: 100%;
  transition: width 0.5s ease-in-out;
}

@keyframes loading {
  0% {
    width: 0%;
  }

  50% {
    width: 40%;
  }

  75% {
    width: 60%;
  }

  100% {
    width: 70%;
  }
}
</style>
