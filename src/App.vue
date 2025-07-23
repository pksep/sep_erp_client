<template>
  <PushNotification :is-not-app="state.renderApplication" />
  <div id="nav" v-if="state.renderApplication">
    <HeadersNav @exit="unAuth" />
    <MenuItem :active-menu="activeMenu" />
    <UserActionNotificationsVue />
    <div class="container">
      <YBreadCrumbs
        v-if="breadcrumbs"
        :items="breadcrumbs"
        :key="route.path"
        @click="routesSelect"
      />
      <Suspense>
        <template #default>
          <router-view />
        </template>
        <template #fallback>
          <Loader />
        </template>
      </Suspense>
    </div>
  </div>
  <template v-if="!state.renderApplication">
    <Authorization />
  </template>
</template>
<script setup lang="ts">
import '@/assets/style/style.css';
import HeadersNav from '@/UI/HeaderNav';
import MenuItem from '@/components/MenuLeft';
import Authorization from '@/views/Authorization';
import { computed, reactive } from 'vue';
import UserActionNotificationsVue from '@/UI/UserActionNotifications';
import PushNotification from '@/UI/PushNotification';
import { useAuthStore } from '@/stores/auth';
import { RouteLocation, useRoute, useRouter } from 'vue-router';
import { routes } from '@/router/routes';
import { BreadcrumbsType } from '@/UI/types/breadcrumbs';
import { useNavigationStore } from './stores/navigation';

const authStore = useAuthStore();
const route = useRoute();
const router = useRouter();
const navigationStore = useNavigationStore();

const state = reactive({
  renderApplication: computed(() => authStore.getAuth && route.path !== '/oidc')
});

const breadcrumbs = computed<BreadcrumbsType>(() => getBreadCrumbs(route));
const activeMenu = computed<string>(() =>
  breadcrumbs.value.length > 0 ? breadcrumbs.value[1]?.path : '/'
);
const getCachedBreadcrumbs = computed(() => navigationStore.getBreadcrumbs);
const currentUrlCached = computed(() => navigationStore.getCurrentUrl);

const getBreadCrumbs = (route: RouteLocation, answer = []): BreadcrumbsType => {
  if (getCachedBreadcrumbs.value && route.fullPath === currentUrlCached.value) {
    return getCachedBreadcrumbs.value;
  }
  const firstItem = {
    title: 'Главная',
    path: '/'
  };
  if (route.path === '/') {
    const defaultItem = [firstItem];
    navigationStore.setCacheBreadcrumbs(defaultItem);
    return defaultItem;
  }

  const title = route.meta?.title || route.name;
  answer.unshift({
    title: title,
    path: route.path
  });

  const routeItem = routes.find(r => r.name === route.name);

  if (routeItem && routeItem.meta?.parent) {
    const parentRoute = routes.find(r => r.path === routeItem.meta.parent);

    if (parentRoute) {
      const location = router.resolve(parentRoute);
      return getBreadCrumbs(location, answer);
    }
  }

  if (
    route.matched[0].path !== route.path &&
    route.matched[0].name !== route.name
  ) {
    const parentRoute = routes.find(r => r.path === route.matched[0].path);
    if (route.matched[0].path) {
      const location = router.resolve(parentRoute);
      if (location.matched[0].path !== '/:catchAll(.*)') {
        return getBreadCrumbs(location, answer);
      }
    }
  }

  const result = [firstItem, ...answer];
  navigationStore.setCacheBreadcrumbs(result);
  return result;
};

const routesSelect = item => {
  router.push(item);
};

const unAuth = () => authStore.unAuth();
</script>

<style src="@vueform/multiselect/themes/default.css"></style>
<style>
.btn-sub-group {
  display: flex;
  gap: 10px;
}

h3 {
  font-weight: unset;
  font-size: 21px;
}

.operation-block {
  display: flex;
  flex-wrap: wrap;
}

table {
  border: 1px solid #d3d3d3;
  border-collapse: collapse;
  font-size: 16px;
}

th {
  border: 1px solid #d3d3d3;
  padding: 6px;
}

td {
  border: 1px solid #d3d3d3;
  padding: 5px;
  white-space: pre-wrap;
}

option {
  white-space: pre-wrap;
}

button {
  cursor: pointer;
  height: 25px;
  padding: 5px;
  border-radius: 5px;
  border: 1px solid #d3d3d3;
}

.calendar-input {
  width: 100px;
  height: 22px;
}

.input-periud {
  width: 40px;
  height: 22px;
}

a {
  text-decoration: none;
  color: #000 !important;
}

.width-350 {
  width: 350px;
}

.scrolls-type-490 {
  height: 490px !important;
}

.cont {
  float: left;
}

.container {
  margin-right: 15px;
}

.block {
  padding: 20px;
  border-radius: 5px;
  background-color: var(--blue15);
}

input {
  border-radius: 5px;
  border: 1px solid #d3d3d3;
  padding: 5px;
  width: max-content;
}

input[type='checkbox'] {
  padding: 0;
}

.fullName-yui-kit {
  z-index: 10 !important;
}
</style>
