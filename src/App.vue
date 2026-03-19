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
  <dialog ref="tourDialog" class="tour-dialog" @cancel.prevent @close.prevent>
    <VOnboardingWrapper
      v-if="onboardingStore.isTourRunning"
      ref="wrapper"
      v-model:index="onboardingStore.currentStep"
      :options="{
        labels: {
          previousButton: 'Назад',
          nextButton: 'Далее',
          finishButton: 'Завершить'
        },
        overlay: {
          preventOverlayInteraction: false,
          padding: 10,
          borderRadius: 10
        },
        popper: {
          modifiers: [
            {
              name: 'offset',
              options: { offset: [0, 22] } // [skid, distance]
            }
          ]
        }
      }"
      :steps="onboardingStore.activeTour"
      @exit="onFinish"
      @finish="onFinish"
    >
      <template #default="{ step, next, previous, exit, isFirst, isLast }">
        <VOnboardingStep class="base-tour-step">
          <div class="base-tour">
            <div class="base-tour__main">
              <div class="base-tour__top">
                <div class="base-tour__title">
                  {{ step.content?.title }}
                </div>

                <YIcon
                  class="base-tour__icon"
                  height="16"
                  name="cross-large"
                  width="16"
                  @click="exit"
                />
              </div>
            </div>

            <div class="base-tour__text">
              {{ step.content?.description }}
            </div>

            <div class="base-tour__buttons">
              <YButton
                v-if="!isFirst"
                class="base-tour__button"
                type="secondary"
                @click="previous"
              >
                Назад
              </YButton>

              <YButton
                id="tour-next-btn"
                class="base-tour__button"
                @click="next"
              >
                {{ isLast ? 'Закрыть' : 'Далее' }}
              </YButton>
            </div>
          </div>
        </VOnboardingStep>
      </template>
    </VOnboardingWrapper>
  </dialog>
</template>
<script setup lang="ts">
import '@/assets/style/style.css';
import HeadersNav from '@/UI/HeaderNav.vue';
import MenuItem from '@/components/MenuLeft';
import Authorization from '@/views/Authorization';
import {
  computed,
  reactive,
  watch,
  ref,
  nextTick,
  onMounted,
  onUnmounted
} from 'vue';
import UserActionNotificationsVue from '@/UI/UserActionNotifications';
import PushNotification from '@/UI/PushNotification';
import { useAuthStore } from '@/stores/auth';
import { RouteLocation, useRoute, useRouter } from 'vue-router';
import { BreadcrumbsType } from '@/UI/types/breadcrumbs';
import { useNavigationStore } from './stores/navigation';
import { useGlobalStore } from '@/stores/global';
import {
  VOnboardingStep,
  VOnboardingWrapper,
  useVOnboarding
} from 'v-onboarding';
import { useOnboardingStore } from '@/stores/onboarding';
import 'v-onboarding/dist/style.css';

const authStore = useAuthStore();
const route = useRoute();
const router = useRouter();
const navigationStore = useNavigationStore();
const globalStore = useGlobalStore();
const onboardingStore = useOnboardingStore();

const wrapper = ref(null);
const tourDialog = ref<HTMLDialogElement | null>(null);
const { start, finish } = useVOnboarding(wrapper);

const handleGlobalKeydown = (event: KeyboardEvent) => {
  if (onboardingStore.isTourRunning && event.key === 'Enter') {
    event.preventDefault();
    event.stopPropagation();
    event.stopImmediatePropagation();

    // Программно нажимаем кнопку "Далее" / "Закрыть", чтобы запустить всю нативную логику
    const nextBtn = document.getElementById('tour-next-btn');
    if (nextBtn) {
      nextBtn.click();
    } else {
      // Фолбэк, если кнопки почему-то нет
      if (
        onboardingStore.currentStep >=
        onboardingStore.activeTour.length - 1
      ) {
        onboardingStore.stopTour();
      } else {
        onboardingStore.currentStep++;
      }
    }
  }
};

// Глобальный слушатель: при выполнении тура, предотвращает закрытие модального окна при клике на
// прозрачный слой модального окна. Модальное окно имеет pointer-events:none, поэтому клики проходят
// через него и закрывают YModal, вызывая @click.self close.
const handleTourClick = (event: Event) => {
  if (!onboardingStore.isTourRunning) return;
  const target = event.target as HTMLElement;
  // Пропускаем только клики, которые приходят непосредственно на прозрачный слой модального окна
  // (не на само туровый модальное окно, потому что оно имеет pointer-events:none). Это предотвращает
  // обработку @click.self YModal'а.
  if (
    target.tagName === 'DIALOG' &&
    !target.classList.contains('tour-dialog')
  ) {
    event.stopPropagation();
    event.preventDefault();
  }
};

onMounted(() => {
  // Фаза захвата, чтобы мы перехватывали до обработчиков компонентов
  document.addEventListener('click', handleTourClick, true);
  document.addEventListener('mousedown', handleTourClick, true);
  document.addEventListener('pointerdown', handleTourClick, true);
});

onUnmounted(() => {
  document.removeEventListener('click', handleTourClick, true);
  document.removeEventListener('mousedown', handleTourClick, true);
  document.removeEventListener('pointerdown', handleTourClick, true);
});

watch(
  () => onboardingStore.isTourRunning,
  async val => {
    if (val) {
      window.addEventListener('keydown', handleGlobalKeydown, true);
      await nextTick();
      // Открываем туровый диалог в верхнем слое, чтобы он отображался поверх всех других диалогов
      if (tourDialog.value && !tourDialog.value.open) {
        tourDialog.value.showModal();
      }
      start();
    } else {
      window.removeEventListener('keydown', handleGlobalKeydown, true);
      finish();
      // Закрываем туровый диалог при завершении тура, чтобы разблокировать интерфейс
      if (tourDialog.value?.open) {
        tourDialog.value.close();
      }
    }
  }
);

// Следим за текущим шагом: если элемент шага не найден в DOM, пропускаем шаг вперёд.
// Это защищает от зависания тура, если элемент исчезает в процессе навигации.
watch(
  () => onboardingStore.currentStep,
  async newStep => {
    if (!onboardingStore.isTourRunning) return;
    // Ждём отрисовки DOM
    await nextTick();
    await new Promise(resolve => requestAnimationFrame(resolve));

    const step = onboardingStore.activeTour[newStep];
    if (!step) return;

    const selector = step.attachTo?.element;
    if (selector && !document.querySelector(selector)) {
      // Элемент не найден — пропускаем
      if (newStep >= onboardingStore.activeTour.length - 1) {
        // Последний шаг — завершаем тур
        onboardingStore.stopTour();
      } else {
        onboardingStore.currentStep = newStep + 1;
      }
    }
  }
);

const onFinish = () => {
  onboardingStore.stopTour();
  // Безопасность: убедимся, что диалог закрыт
  if (tourDialog.value?.open) {
    tourDialog.value.close();
  }
};

const state = reactive({
  renderApplication: computed(
    () => authStore.getAuth && route.path !== '/oidc'
  ),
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

const unAuth = () => authStore.unAuth();
</script>

<style src="@vueform/multiselect/themes/default.css"></style>
<style>
:root {
  --v-onboarding-overlay-fill: var(--background-color-40);
  --v-onboarding-overlay-opacity: 1;
  --v-onboarding-step-arrow-size: 0px;
}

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

a {
  text-decoration: none;
  color: #000 !important;
}

.container {
  margin-left: 230px;
  margin-right: 15px;
  transition: margin-left 0.3s;

  &.container__large {
    margin-left: 60px;
  }
}

.block {
  padding: 20px;
  border-radius: 5px;
  background-color: var(--background-light-color);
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

@media (max-width: 801px) {
  #nav:not(.menu.menu__collapsed) {
    header.header {
      padding-left: 60px;
    }
  }
}

/* v-onboarding: уменьшение заголовка шага */
.v-onboarding-item__header-title {
  font-size: 14px !important;
  font-weight: 600 !important;
  margin: 0 !important;
}

/* Tour dialog: transparent container that enters the browser top layer via showModal() */
.tour-dialog {
  position: fixed;
  inset: 0;
  width: 100%;
  height: 100%;
  max-width: 100%;
  max-height: 100%;
  margin: 0;
  padding: 0;
  border: none;
  background: transparent;
  overflow: visible;
  pointer-events: none;
}

.tour-dialog::backdrop {
  background: transparent;
}

.tour-dialog[open] {
  display: block;
}

/* v-onboarding: ensure wrapper covers viewport */
[data-v-onboarding-wrapper] {
  position: fixed !important;
  inset: 0 !important;
  pointer-events: auto !important;
}

.v-onboarding-item,
.v-onboarding-item__popover {
  pointer-events: auto !important;
}

.base-tour {
  max-width: 300px;

  padding: 20px;

  border-radius: 15px;
  border: 1px solid var(--primary-color);

  background-color: var(--white);
  gap: 20px;
}
.base-tour,
.base-tour__main {
  display: flex;
  flex-direction: column;
}

.base-tour__main {
  gap: 15px;
}

.base-tour__top {
  display: flex;
  justify-content: space-between;
}

.base-tour__title {
  font-size: 16px;
  font-weight: 700;
  color: var(--text-color);
}

.base-tour__icon {
  color: var(--text-color);
  flex-shrink: 0;
  cursor: pointer;
}

.base-tour__text {
  font-size: 14px;
  color: var(--text-neutral-color);
}

.base-tour__buttons {
  display: flex;
  gap: 10px;
}

.base-tour__button {
  flex: 1 1 0;
  display: flex;
  justify-content: center;
}

.base-tour-step svg {
  stroke-width: 1px;
  stroke: var(--primary-color);
}
</style>
