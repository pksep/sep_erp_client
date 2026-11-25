<template>
  <NotificationPortal />
  <RouterView v-if="route.name === 'mobile-login'" :key="route.path" />
  <template v-else-if="auth.getAuth">
    <HeaderNav mini-app @exit="logout" />
    <div class="mobile-apps-content">
      <nav aria-label="Хлебные крошки">
        <YBreadCrumbs
          :key="route.path"
          :items="breadcrumbs"
          @click="router.push($event.path)"
        />
      </nav>
      <BasePage>
        <template #title>{{ pageTitle }}</template>
        <RouterView
          :key="showRevisionOperation ? route.fullPath : route.path"
        />
      </BasePage>
    </div>
  </template>
</template>

<script setup lang="ts">
import { RevisionEntityTypes } from '@pksep/zod-shared';
import { revisionType, revisionTypeNames } from './revision-types';
import { computed, onMounted, onUnmounted } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import BasePage from '@/components/BasePage/BasePage.vue';
import HeaderNav from '@/UI/HeaderNav.vue';
import NotificationPortal from '@/UI/NotificationPortal.vue';
import type { BreadcrumbsType } from '@/UI/types/breadcrumbs';
import { useAuthStore } from '@/stores/auth';

const route = useRoute();
const router = useRouter();
const auth = useAuthStore();

const showRevisionOperation = computed(
  () =>
    route.name === 'mobile-revision-entry' ||
    route.name === 'mobile-revision-print'
);

const pageTitle = computed(() =>
  route.name === 'mobile-revision-entry' && route.params.materialId
    ? revisionTypeNames[
        revisionType(route.params.entityType) ?? RevisionEntityTypes.material
      ]
    : route.meta.title ?? ''
);

/** Названия и адреса берутся из маршрутов, в том числе при входе по прямой ссылке. */
const breadcrumbs = computed<BreadcrumbsType>(() => {
  const parents: string[] = [];

  if (route.name !== 'mobile-apps') parents.push('mobile-apps');
  if (showRevisionOperation.value) parents.push('mobile-revision');

  return [...parents.map(name => router.resolve({ name })), route].map(
    item => ({
      title: item === route ? pageTitle.value : item.meta.title ?? '',
      path: item.path
    })
  );
});

/** После выхода через меню профиля открывает форму входа мини-приложений. */
const logout = async (): Promise<void> => {
  await auth.logout();
  await router.replace({ name: 'mobile-login' });
};

const manifest = document.createElement('link');
const appleIcon = document.createElement('link');

onMounted(() => {
  manifest.rel = 'manifest';
  manifest.href = '/mobile-apps.webmanifest';
  appleIcon.rel = 'apple-touch-icon';
  appleIcon.href = '/icon/favicon-180x180.png';
  document.head.append(manifest, appleIcon);
});

onUnmounted(() => {
  manifest.remove();
  appleIcon.remove();
});
</script>

<style src="./mobile-apps.css"></style>
