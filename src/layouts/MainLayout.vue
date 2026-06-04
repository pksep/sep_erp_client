<template>
  <PushNotification :is-not-app="state.renderApplication" />
  <div v-if="state.renderApplication" id="nav">
    <HeadersNav @exit="unAuth" />
    <MenuItem :active-menu="activeMenu" />
    <UserActionNotificationsVue />
    <div :class="{ container: true, container__large: state.isCollapsed }">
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
</template>

<script setup lang="ts">
import '@/assets/style/style.css';
import HeadersNav from '@/UI/HeaderNav.vue';
import MenuItem from '@/components/MenuLeft';
import Authorization from '@/views/Authorization';
import UserActionNotificationsVue from '@/UI/UserActionNotifications';
import PushNotification from '@/UI/PushNotification';
import { useAuthStore } from '@/stores/auth';
import { useGlobalStore } from '@/stores/global';
import { useNavigationStore } from '@/stores/navigation';
import { BreadcrumbsType } from '@/UI/types/breadcrumbs';

import { computed, reactive } from 'vue';
import { RouteLocation, useRoute, useRouter } from 'vue-router';

const authStore = useAuthStore();
const route = useRoute();
const router = useRouter();
const navigationStore = useNavigationStore();
const globalStore = useGlobalStore();

const state = reactive({
  renderApplication: computed(() => authStore.getAuth),
  isCollapsed: computed(() => globalStore.getCollapsedMenu)
});

const breadcrumbs = computed<BreadcrumbsType>(() => getBreadCrumbs(route));
const activeMenu = computed<string>(() =>
  breadcrumbs.value.length > 0 ? breadcrumbs.value[1]?.path : '/'
);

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

  const result = [firstItem, ...items];
  navigationStore.setCacheBreadcrumbs(result);

  return result;
};

const routesSelect = item => {
  router.push(item);
};

const unAuth = () => authStore.logout();
</script>

<style scoped></style>
