<template>
  <router-view />

  <dialog ref="tourDialog" class="tour-dialog" @cancel.prevent @close.prevent>
    <VOnboardingWrapper
      v-if="onboardingStore.isTourRunning"
      ref="wrapper"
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
      <template #default="{ step, exit, index }">
        <div
          v-if="tourStepMarkers.length"
          aria-label="Быстрый переход по шагам тура"
          class="tour-step-markers"
        >
          <button
            v-for="marker in tourStepMarkers"
            :key="marker.index"
            class="tour-step-marker"
            type="button"
            :aria-label="`Перейти к шагу «${marker.title}»`"
            :style="{ left: `${marker.left}px`, top: `${marker.top}px` }"
            :title="marker.title"
            @click.stop="goToMarkedTourStep(marker.index)"
          >
            ?
          </button>
        </div>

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

            <div
              v-html="step.content?.description"
              class="base-tour__text"
            ></div>

            <div class="base-tour__buttons">
              <YButton
                v-if="hasPreviousVisibleTourStep(index)"
                class="base-tour__button"
                type="secondary"
                @click="goToPreviousVisibleTourStep(index)"
              >
                Назад
              </YButton>

              <YButton
                id="tour-next-btn"
                class="base-tour__button"
                @click="goToNextVisibleTourStep(index)"
              >
                {{ hasNextVisibleTourStep(index) ? 'Далее' : 'Закрыть' }}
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
import {
  VOnboardingStep,
  VOnboardingWrapper,
  useVOnboarding
} from 'v-onboarding';
import { useOnboardingStore } from '@/stores/onboarding';
import { useThemeStore } from '@/stores/theme';
import 'v-onboarding/dist/style.css';
import { nextTick, onMounted, onUnmounted, ref, watch } from 'vue';
import { restoreShowMessages } from '@/utils';
import type { ITourStepMarker } from '@/extensions/tour/interface/interface';

const onboardingStore = useOnboardingStore();
const themeStore = useThemeStore();
const wrapper = ref(null);
const tourDialog = ref<HTMLDialogElement | null>(null);
const tourStepMarkers = ref<ITourStepMarker[]>([]);
const { start, finish, goToStep } = useVOnboarding(wrapper);
const TOUR_STEP_MARKER_SIZE = 16;
let tourStepMarkerAnimationFrame: number | null = null;

// Инициализируем тему на уровне приложения, чтобы восстановить ее до загрузки вложенных компонентов.
themeStore.initTheme();

/**
 * Проверяет, что цель шага видима в текущей области браузера.
 * @param element - Найденная DOM-цель шага тура.
 * @returns true для отображаемого элемента в пределах окна браузера.
 */
const isVisibleTourTarget = (element: Element): boolean => {
  // Нулевой прямоугольник означает, что цель скрыта текущим состоянием страницы.
  const rect = element.getBoundingClientRect();

  // За пределами viewport маркер появится после прокрутки страницы или контейнера.
  return (
    rect.width > 0 &&
    rect.height > 0 &&
    rect.right > 0 &&
    rect.bottom > 0 &&
    rect.left < window.innerWidth &&
    rect.top < window.innerHeight
  );
};

/**
 * Собирает позиции быстрых переходов для видимых целей активного тура.
 * @returns Маркеры, привязанные к индексам существующих шагов тура.
 */
const createTourStepMarkers = (): ITourStepMarker[] => {
  // Один проход сохраняет тот же порядок и индексы, что использует v-onboarding.
  return onboardingStore.activeTour.flatMap((step, index) => {
    // Все туры проекта используют стабильные data-tour-id селекторы.
    const selector = step.attachTo?.element;

    // Шаг без цели нельзя привязать к конкретному элементу интерфейса.
    if (!selector) return [];

    // На странице может присутствовать только часть шагов динамического тура.
    const target = document.querySelector(selector);

    // Отсутствующие и скрытые цели не получают микро-маркер.
    if (!target || !isVisibleTourTarget(target)) return [];

    // Позиция рассчитывается после проверки фактической видимости th.
    const rect = target.getBoundingClientRect();
    const halfMarkerSize = TOUR_STEP_MARKER_SIZE / 2;

    // Ограничения удерживают кнопку целиком внутри viewport у крайних целей.
    const left = Math.min(
      window.innerWidth - halfMarkerSize,
      Math.max(halfMarkerSize, rect.right - halfMarkerSize)
    );
    const top = Math.min(
      window.innerHeight - halfMarkerSize,
      Math.max(halfMarkerSize, rect.top + halfMarkerSize)
    );

    // Заголовок шага используется в tooltip и доступном имени кнопки.
    return [
      {
        index,
        left,
        title: step.content.title,
        top
      }
    ];
  });
};

/**
 * Синхронизирует микро-маркеры с текущими координатами целей тура.
 * @returns Ничего не возвращает.
 */
const refreshTourStepMarkers = (): void => {
  // Текущий animation frame завершен и может быть запланирован снова.
  tourStepMarkerAnimationFrame = null;

  // После закрытия тура вспомогательный слой должен исчезнуть сразу.
  if (!onboardingStore.isTourRunning) {
    tourStepMarkers.value = [];

    return;
  }

  // Координаты пересчитываются из актуального DOM после scroll или resize.
  tourStepMarkers.value = createTourStepMarkers();
};

/**
 * Планирует один пересчет маркеров на ближайший кадр браузера.
 * @returns Ничего не возвращает.
 */
const scheduleTourStepMarkersRefresh = (): void => {
  // Частые scroll-события объединяются в один расчет на кадр.
  if (tourStepMarkerAnimationFrame !== null) return;

  // requestAnimationFrame выполняет чтение layout перед следующей отрисовкой.
  tourStepMarkerAnimationFrame = window.requestAnimationFrame(
    refreshTourStepMarkers
  );
};

const findVisibleTourStepIndex = (startIndex: number, direction: 1 | -1) => {
  for (
    let index = startIndex;
    index >= 0 && index < onboardingStore.activeTour.length;
    index += direction
  ) {
    if (isStepVisible(onboardingStore.activeTour[index])) {
      return index;
    }
  }

  return -1;
};

const isStepVisible = (step?: { attachTo?: { element: string } }) => {
  const selector = step?.attachTo?.element;

  if (!selector) return true;

  return !!document.querySelector(selector);
};

const waitForAnimationFrame = () =>
  new Promise(resolve => requestAnimationFrame(resolve));

const waitForStepElement = async (selector?: string, timeout = 300) => {
  if (!selector) return true;

  if (document.querySelector(selector)) return true;

  await nextTick();
  await waitForAnimationFrame();

  if (document.querySelector(selector)) return true;

  return await new Promise<boolean>(resolve => {
    const observer = new MutationObserver(() => {
      if (document.querySelector(selector)) {
        observer.disconnect();
        resolve(true);
      }
    });

    observer.observe(document.body, {
      childList: true,
      subtree: true,
      attributes: true
    });

    window.setTimeout(() => {
      observer.disconnect();
      resolve(!!document.querySelector(selector));
    }, timeout);
  });
};

const resolveVisibleTourStepIndex = async (
  targetIndex: number,
  direction: 1 | -1
) => {
  const step = onboardingStore.activeTour[targetIndex];

  if (!step) return -1;

  const selector = step.attachTo?.element;

  if (await waitForStepElement(selector)) {
    return targetIndex;
  }

  return findVisibleTourStepIndex(targetIndex + direction, direction);
};

const setVisibleTourStep = async (targetIndex: number, direction: 1 | -1) => {
  const resolvedIndex = await resolveVisibleTourStepIndex(
    targetIndex,
    direction
  );

  if (resolvedIndex === -1) {
    onFinish();
    return;
  }

  if (resolvedIndex !== onboardingStore.currentStep) {
    goToStep(resolvedIndex);
    onboardingStore.currentStep = resolvedIndex;
  }
};

/**
 * Перематывает активный тур прямо к выбранному элементу интерфейса.
 * @param targetIndex - Индекс шага, сохраненный в микро-маркере.
 * @returns Promise, завершающийся после выбора доступного шага.
 */
const goToMarkedTourStep = async (targetIndex: number): Promise<void> => {
  // Направление нужно для корректного поиска соседнего шага при изменении DOM.
  const direction =
    targetIndex >= onboardingStore.currentStep ? (1 as const) : (-1 as const);

  // Используем общую проверку видимости, как у кнопок «Назад» и «Далее».
  await setVisibleTourStep(targetIndex, direction);

  // После возможной прокрутки Popper координаты маркеров уточняются на кадре.
  scheduleTourStepMarkersRefresh();
};

const hasPreviousVisibleTourStep = (index: number) =>
  findVisibleTourStepIndex(index - 1, -1) !== -1;

const hasNextVisibleTourStep = (index: number) =>
  findVisibleTourStepIndex(index + 1, 1) !== -1;

const goToPreviousVisibleTourStep = async (index: number) => {
  const previousIndex = findVisibleTourStepIndex(index - 1, -1);

  if (previousIndex !== -1) {
    goToStep(previousIndex);
    onboardingStore.currentStep = previousIndex;
  }
};

const goToNextVisibleTourStep = async (index: number) => {
  const nextIndex = await resolveVisibleTourStepIndex(index + 1, 1);

  if (nextIndex === -1) {
    onFinish();
    return;
  }

  goToStep(nextIndex);
  onboardingStore.currentStep = nextIndex;
};

const handleGlobalKeydown = (event: KeyboardEvent) => {
  if (onboardingStore.isTourRunning) {
    if (event.key === 'Enter') {
      event.preventDefault();
      event.stopPropagation();
      event.stopImmediatePropagation();

      // Программно нажимаем кнопку "Далее" / "Закрыть", чтобы запустить всю нативную логику
      const nextBtn = document.getElementById('tour-next-btn');
      if (nextBtn) {
        nextBtn.click();
      }
    }

    if (event.key === 'Escape') {
      event.preventDefault();
      event.stopPropagation();
      event.stopImmediatePropagation();

      onFinish();
    }
  }

  if (event.key === 'ArrowLeft') {
    event.preventDefault();
    event.stopPropagation();
    event.stopImmediatePropagation();

    goToPreviousVisibleTourStep(onboardingStore.currentStep);
  }

  if (event.key === 'ArrowRight') {
    event.preventDefault();
    event.stopPropagation();
    event.stopImmediatePropagation();

    goToNextVisibleTourStep(onboardingStore.currentStep);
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

const onFinish = () => {
  onboardingStore.stopTour();
  // Безопасность: убедимся, что диалог закрыт
  if (tourDialog.value?.open) {
    tourDialog.value.close();
  }
};

watch(
  () => onboardingStore.isTourRunning,
  async val => {
    if (val) {
      window.addEventListener('keydown', handleGlobalKeydown, true);
      window.addEventListener('resize', scheduleTourStepMarkersRefresh);
      document.addEventListener('scroll', scheduleTourStepMarkersRefresh, true);
      await nextTick();
      // Открываем туровый диалог в верхнем слое, чтобы он отображался поверх всех других диалогов
      if (tourDialog.value && !tourDialog.value.open) {
        tourDialog.value.showModal();
      }
      start();
      onboardingStore.currentStep = 0;
      await setVisibleTourStep(0, 1);
      scheduleTourStepMarkersRefresh();
    } else {
      window.removeEventListener('keydown', handleGlobalKeydown, true);
      window.removeEventListener('resize', scheduleTourStepMarkersRefresh);
      document.removeEventListener(
        'scroll',
        scheduleTourStepMarkersRefresh,
        true
      );
      tourStepMarkers.value = [];
      finish();
      // Закрываем туровый диалог при завершении тура, чтобы разблокировать интерфейс
      if (tourDialog.value?.open) {
        tourDialog.value.close();
      }
    }
  }
);

onMounted(() => {
  restoreShowMessages();
  // Фаза захвата, чтобы мы перехватывали до обработчиков компонентов
  document.addEventListener('click', handleTourClick, true);
  document.addEventListener('mousedown', handleTourClick, true);
  document.addEventListener('pointerdown', handleTourClick, true);
});

onUnmounted(() => {
  window.removeEventListener('resize', scheduleTourStepMarkersRefresh);
  document.removeEventListener('scroll', scheduleTourStepMarkersRefresh, true);
  document.removeEventListener('click', handleTourClick, true);
  document.removeEventListener('mousedown', handleTourClick, true);
  document.removeEventListener('pointerdown', handleTourClick, true);

  if (tourStepMarkerAnimationFrame !== null) {
    window.cancelAnimationFrame(tourStepMarkerAnimationFrame);
  }
});
</script>

<style src="@vueform/multiselect/themes/default.css"></style>
<style>
:root {
  --v-onboarding-overlay-fill: var(--background-color-40);
  --v-onboarding-overlay-opacity: 1;
  --v-onboarding-step-arrow-size: 0px;
}

option {
  white-space: pre-wrap;
}

a {
  text-decoration: none;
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
  background-color: var(--surface-input-secondary);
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

.tour-step-markers {
  position: fixed;
  inset: 0;
  z-index: var(--v-onboarding-marker-z, 15);
  pointer-events: none;
}

.tour-step-marker {
  position: fixed;
  display: flex;
  align-items: center;
  justify-content: center;
  width: 16px;
  height: 16px;
  padding: 0;
  border: 1px solid var(--text-brand);
  border-radius: 50%;
  color: var(--text-brand);
  background-color: var(--surface-overlay);
  box-shadow: 0 1px 4px rgb(0 0 0 / 20%);
  font-size: 11px;
  font-weight: 700;
  line-height: 1;
  pointer-events: auto;
  cursor: pointer;
  transition:
    color 0.2s ease,
    background-color 0.2s ease,
    border-color 0.2s ease;
}

.tour-step-marker:hover,
.tour-step-marker:focus-visible {
  border-color: var(--text-link);
  color: var(--surface-overlay);
  background-color: var(--text-link);
  outline: none;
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
  border: 1px solid var(--border-hover);

  background-color: var(--surface-overlay);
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
  color: var(--text-primary);
}

.base-tour__icon {
  color: var(--text-primary);
  flex-shrink: 0;
  cursor: pointer;
}

.base-tour__text {
  font-size: 14px;
  color: var(--text-secondary);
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
  stroke: var(--text-brand);
}
</style>
