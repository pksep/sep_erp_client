<template>
  <div class="main-layout">
    <div class="main-layout__page-loader" :class="classPageLoader"></div>

    <PushNotification :is-not-app="state.renderApplication" />
    <div v-if="state.renderApplication" id="nav">
      <img
        alt=""
        aria-hidden="true"
        class="main-layout__decoration"
        draggable="false"
        height="90"
        src="@/assets/img/page-winter.svg"
        width="397"
      />
      <HeadersNav @exit="unAuth" />
      <MenuItem :active-menu="activeMenu" />
      <div
        class="main-layout__content container"
        :class="{
          container__large: state.isCollapsed,
          'main-layout__content--projects': route.name === 'projects'
        }"
      >
        <div
          v-if="isUnstableConnectionWarningVisible"
          class="main-layout__error"
        >
          <div class="main-layout__error-content">
            <YIcon
              class="main-layout__error-icon main-layout__error-icon_red"
              name="alert-triangle"
            />

            <div class="main-layout__info">
              <div class="main-layout__title">Нестабильное соединение</div>

              <div class="main-layout__description">
                Сайт может работать с перебоями. Проверьте интернет-соединение
                или отключите VPN.
              </div>
            </div>
          </div>

          <div class="main-layout__button" @click="handleCloseError">
            <YIcon
              class="main-layout__error-icon"
              height="16"
              name="cross-large"
              width="16"
            />
          </div>
        </div>

        <div v-show="hasPageBreadcrumbs" ref="pageBreadcrumbsTarget" />
        <!-- YUI запоминает текст при монтировании: имя проекта входит в ключ. -->
        <YBreadCrumbs
          v-if="breadcrumbs && !hasPageBreadcrumbs"
          :key="`${route.path}:${projectBreadcrumbTitle}`"
          :items="breadcrumbs"
          @click="routesSelect"
        />
        <router-view />
      </div>
      <ReleaseNotesDialog
        :key="authStore._sessionRevision"
        :ready="
          permissionsStore.isLoaded &&
          !isLoading &&
          !onboardingStore.isTourRunning
        "
      />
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
import PushNotification from '@/UI/NotificationPortal.vue';
import ReleaseNotesDialog from '@/components/ReleaseNotes/ReleaseNotesDialog.vue';
import { useAuthStore } from '@/stores/auth';
import { useGlobalStore } from '@/stores/global';
import { useOnboardingStore } from '@/stores/onboarding';
import { usePermissionsStore } from '@/stores/permissions';
import { useTaskBoardProjectsStore } from '@/stores/task-board-projects';
import { BreadcrumbsType } from '@/UI/types/breadcrumbs';
import {
  hideUnstableConnectionWarning,
  isUnstableConnectionWarningVisible
} from '@/telemetry/unstable-connection-warning';

import { computed, provide, reactive, ref } from 'vue';
import { PAGE_BREADCRUMBS_KEY } from './interfaces/page-breadcrumbs';
import { RouteLocation, useRoute, useRouter } from 'vue-router';
import usePageLoader from '@/extensions/loader/use-page-loader';
import { useCentralSessionHeartbeat } from '@/extensions/use-central-session-heartbeat';
import { useUserActivity } from '@/extensions/use-user-activity';
import { useProductionRecalculationNotification } from '@/extensions/use-production-recalculation-notification';
import { getAppsPageTitle } from '@/views/MobileApps/revision-types';

const authStore = useAuthStore();
const onboardingStore = useOnboardingStore();
const permissionsStore = usePermissionsStore();

useCentralSessionHeartbeat();
useUserActivity();

const route = useRoute();
const router = useRouter();
const globalStore = useGlobalStore();
const projectsStore = useTaskBoardProjectsStore();
const pageBreadcrumbsTarget = ref<HTMLElement | null>(null);
const hasPageBreadcrumbs = ref(false);

// Страница может перенести свой путь наверх вместе с обработчиками переходов и DnD.
provide(PAGE_BREADCRUMBS_KEY, {
  target: pageBreadcrumbsTarget,
  isOverridden: hasPageBreadcrumbs
});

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

/** Берёт актуальное имя проекта; до загрузки сохраняет название из ссылки. */
const projectBreadcrumbTitle = computed<string>(() => {
  // Окно задачи поверх списка проектов не меняет крошки самого списка.
  if (route.name !== 'project') return '';

  const project = projectsStore.projects.find(
    item => item.id === Number(route.params.id)
  );

  return (
    project?.title ||
    (typeof route.query.title === 'string' && route.query.title) ||
    'Проект'
  );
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

/** Формирует хлебные крошки из текущего маршрута. */
const getBreadCrumbs = (route: RouteLocation): BreadcrumbsType => {
  // Состав и порядок крошек определяются метаданными маршрутов.
  const routesWithBreadcrumbs = route.matched.filter(m => m.meta?.title);

  const firstItem = {
    title: 'Главная',
    path: '/'
  };
  if (route.path === '/') {
    const defaultItem = [firstItem];
    return defaultItem;
  }

  const items = routesWithBreadcrumbs.map(record => {
    if (route.meta.appsInSettings && record.name === route.name) {
      return { title: getAppsPageTitle(route), path: route.path };
    }

    return {
      title:
        record.name === 'project'
          ? projectBreadcrumbTitle.value
          : record.meta.title,
      path: record.path
    };
  });

  // Заголовок базы материалов вычисляется при переходе и отсутствует в route.matched.
  if (
    route.name === 'materials' &&
    !routesWithBreadcrumbs.some(record => record.name === route.name) &&
    route.meta.title
  ) {
    // Добавляем текущую страницу после родительской крошки «Настройки».
    items.push({
      title: route.meta.title,
      path: route.path
    });
  }

  if (route.name === 'actions' && route.query.fromSettings === 'true') {
    items.unshift({
      title: 'Настройки',
      path: '/settings'
    });
  }

  const result = [firstItem, ...items];

  return result;
};

/** Скрывает баннер до следующей загрузки страницы. */
const handleCloseError = (): void => {
  hideUnstableConnectionWarning();
};

const routesSelect = item => {
  router.push(item);
};

const unAuth = () => authStore.logout();
</script>

<style scoped>
/* Целое изображение вынесено за экран, вне обрезающих контейнеров страниц. */
.main-layout__decoration {
  position: fixed;
  top: 60px;
  right: 0;
  width: min(397px, 45vw);
  height: auto;
  pointer-events: none;
  user-select: none;
}

.main-layout__content {
  position: relative;
  margin-left: 230px;
  min-width: 0;
  transition:
    margin-left 0.3s,
    padding-top 0.3s;
}

.main-layout__content:has(.main-layout__error) {
  padding-top: 107px;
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

.main-layout__error {
  position: absolute;
  top: 20px;
  left: 0;
  width: calc(100% + 15px);
  height: 67px;

  padding: 15px;

  display: flex;
  justify-content: space-between;

  border-bottom-left-radius: 8px;
  border-bottom-right-radius: 8px;
  background-color: var(--table-surface-ban);
  border-bottom: 2px solid var(--status-error);
}

.main-layout__error-content {
  display: flex;

  align-items: center;
  gap: 6.5px;
}

.main-layout__error-icon_red {
  color: var(--status-error);
}

.main-layout__info {
  display: flex;
  flex-direction: column;
  gap: 5px;
  color: var(--text-primary);
}

.main-layout__title {
  font-size: 14px;
  font-weight: 700;
}

.main-layout__description {
  font-size: 12px;
}

.main-layout__button {
  cursor: pointer;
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
