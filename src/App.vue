<template>
  <router-view />
  <ReleaseNotes />

  <Loader v-if="isLoading" data-testid="App-PageLoader" page />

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
          v-if="tourStepHighlights.length"
          aria-label="Быстрый переход по шагам тура"
          class="tour-step-highlights"
        >
          <button
            v-for="highlight in tourStepHighlights"
            :key="highlight.index"
            class="tour-step-highlight"
            type="button"
            :aria-label="`Перейти к шагу «${highlight.title}»`"
            :style="{
              borderRadius: highlight.borderRadius,
              height: `${highlight.height}px`,
              left: `${highlight.left}px`,
              top: `${highlight.top}px`,
              width: `${highlight.width}px`
            }"
            :title="highlight.title"
            @click.stop="goToHighlightedTourStep(highlight.index)"
          />
        </div>

        <VOnboardingStep class="base-tour-step">
          <div
            class="base-tour"
            :class="{
              'base-tour_wide': (step.content?.description?.length ?? 0) > 450
            }"
          >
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
                v-if="hasNextVisibleTourStep(index)"
                class="base-tour__button"
                @click="goToNextVisibleTourStep(index)"
              >
                Далее
              </YButton>
              <YButton v-else class="base-tour__button" @click="onFinish">
                Закрыть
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
import Loader from '@/UI/Loader.vue';
import ReleaseNotes from '@/components/ReleaseNotes/ReleaseNotes.vue';
import usePageLoader from '@/extensions/loader/use-page-loader';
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
import type {
  ITourStepHighlight,
  ITourTargetVisibleBounds
} from '@/extensions/tour/interface/interface';

const onboardingStore = useOnboardingStore();
const { isLoading } = usePageLoader();
const themeStore = useThemeStore();
const wrapper = ref(null);
const tourDialog = ref<HTMLDialogElement | null>(null);
const tourStepHighlights = ref<ITourStepHighlight[]>([]);
const { start, finish, goToStep } = useVOnboarding(wrapper);
const TOUR_TARGET_VISIBILITY_TOLERANCE = 1;
const TOUR_TABLE_HEADER_HIGHLIGHT_INSET = 1;
const TOUR_STEP_HIGHLIGHT_GAP = 1;
const TOUR_HEADER_SELECTOR = '[data-tour-id="AppHeader"]';
const CLIPPING_OVERFLOW_VALUES = new Set([
  'auto',
  'clip',
  'hidden',
  'overlay',
  'scroll'
]);
const TOUR_SCROLLABLE_OVERFLOW_VALUES = new Set(['auto', 'overlay', 'scroll']);
let tourStepHighlightAnimationFrame: number | null = null;
let tourEnterPressed = false;

// Инициализируем тему на уровне приложения, чтобы восстановить ее до загрузки вложенных компонентов.
themeStore.initTheme();

/**
 * Проверяет, ограничивает ли overflow видимую область по оси.
 * @param overflow - Вычисленное CSS-значение overflow по оси.
 * @returns true, если содержимое обрезается границами элемента.
 */
const isClippingOverflow = (overflow: string): boolean => {
  // Набор включает стандартные значения и устаревший overlay.
  return CLIPPING_OVERFLOW_VALUES.has(overflow);
};

/**
 * Возвращает нижнюю границу фиксированного хедера приложения.
 * @returns Координата, выше которой рамки тура должны быть обрезаны.
 */
const getTourHeaderBottom = (): number => {
  // На экранах без основного layout хедер может отсутствовать.
  const header = document.querySelector(TOUR_HEADER_SELECTOR);

  // При отсутствии хедера доступна вся высота viewport.
  if (!header) return 0;

  // Ограничиваем границу размером viewport на случай переходного layout.
  const headerRect = header.getBoundingClientRect();

  return Math.min(window.innerHeight, Math.max(0, headerRect.bottom));
};

/**
 * Вычисляет видимые границы цели с учётом viewport и её области прокрутки.
 * @param element - Найденная DOM-цель шага тура.
 * @returns Видимые границы цели или null, если цель полностью скрыта.
 */
const getTourTargetVisibleBounds = (
  element: Element
): ITourTargetVisibleBounds | null => {
  // Нулевой прямоугольник означает, что цель скрыта текущим состоянием страницы.
  const rect = element.getBoundingClientRect();

  // Скрытые через display или пустые цели не участвуют в навигации тура.
  if (rect.width <= 0 || rect.height <= 0) return null;

  // Шапка ERP перекрывает страницу, а нативное модальное окно находится над ней.
  const modalDialog = element.closest('dialog:modal');
  const bounds: ITourTargetVisibleBounds = {
    bottom: window.innerHeight,
    left: 0,
    right: window.innerWidth,
    top: modalDialog ? 0 : getTourHeaderBottom()
  };
  // Модальное окно в верхнем слое не обрезается внешними DOM-контейнерами.
  let parent = element === modalDialog ? null : element.parentElement;

  while (parent) {
    // Вычисленные стили учитывают классы и глобальные правила страницы.
    const style = window.getComputedStyle(parent);
    const parentRect = parent.getBoundingClientRect();

    // Горизонтальное пересечение скрывает цели за пределами таблицы или панели.
    if (isClippingOverflow(style.overflowX)) {
      bounds.left = Math.max(bounds.left, parentRect.left);
      bounds.right = Math.min(bounds.right, parentRect.right);
    }

    // Вертикальное пересечение скрывает цели за пределами прокручиваемого блока.
    if (isClippingOverflow(style.overflowY)) {
      bounds.top = Math.max(bounds.top, parentRect.top);
      bounds.bottom = Math.min(bounds.bottom, parentRect.bottom);
    }

    // Учитываем прокрутку самого окна, но не overflow за его границами.
    if (parent === modalDialog) break;

    parent = parent.parentElement;
  }

  // Финальное пересечение определяет реально видимую часть цели.
  const visibleLeft = Math.max(rect.left, bounds.left);
  const visibleRight = Math.min(rect.right, bounds.right);
  const visibleTop = Math.max(rect.top, bounds.top);
  const visibleBottom = Math.min(rect.bottom, bounds.bottom);

  // Полностью обрезанная цель не должна оставлять рамку у границы контейнера.
  if (visibleRight <= visibleLeft || visibleBottom <= visibleTop) {
    return null;
  }

  return {
    bottom: visibleBottom,
    left: visibleLeft,
    right: visibleRight,
    top: visibleTop
  };
};

/**
 * Проверяет полную видимость заголовка таблицы внутри доступной области.
 * @param element - Цель шага тура.
 * @param bounds - Реально видимая часть цели.
 * @returns true для полностью видимого столбца.
 */
const isTableHeaderFullyVisible = (
  element: Element,
  bounds: ITourTargetVisibleBounds
): boolean => {
  // Для остальных элементов достаточно наличия видимой области.
  if (!(element instanceof HTMLTableCellElement) || element.tagName !== 'TH') {
    return true;
  }

  // Частично обрезанный по любой оси столбец не получает рамку перехода.
  const rect = element.getBoundingClientRect();

  return (
    rect.left >= bounds.left - TOUR_TARGET_VISIBILITY_TOLERANCE &&
    rect.right <= bounds.right + TOUR_TARGET_VISIBILITY_TOLERANCE &&
    rect.top >= bounds.top - TOUR_TARGET_VISIBILITY_TOLERANCE &&
    rect.bottom <= bounds.bottom + TOUR_TARGET_VISIBILITY_TOLERANCE
  );
};

/**
 * Сохраняет рамки блоков и разделяет перекрывающиеся заголовки одной таблицы.
 * @param highlights - Рамки, рассчитанные по текущему положению DOM-целей.
 * @returns Полные рамки блоков с приоритетом вложенных целей.
 */
const separateOverlappingTourStepHighlights = (
  highlights: ITourStepHighlight[]
): ITourStepHighlight[] => {
  // Блоки доступны по всей площади, включая отступы и свободное место вокруг содержимого.
  const availableHighlights = highlights.filter(highlight => {
    if (
      highlight.target.matches(
        '.accordion, .base-accordion, .section-block, details'
      )
    ) {
      return true;
    }

    // Охватывающие рамки страниц и общих контейнеров по-прежнему исключаем.
    return !highlights.some(
      neighbor =>
        neighbor !== highlight && highlight.target.contains(neighbor.target)
    );
  });

  // Копии позволяют безопасно корректировать ширину после общего расчета целей.
  const separatedHighlights = availableHighlights.map(highlight => ({
    ...highlight
  }));

  for (const highlight of separatedHighlights) {
    // Только заголовки таблицы могут перекрываться из-за sticky-колонок.
    if (
      !(highlight.target instanceof HTMLTableCellElement) ||
      highlight.target.tagName !== 'TH'
    ) {
      continue;
    }

    const table = highlight.target.closest('table');

    if (!table) continue;

    let right = highlight.left + highlight.width;

    for (const neighbor of separatedHighlights) {
      // Цели других таблиц и рамки целых блоков не влияют на ширину заголовка.
      if (
        !(neighbor.target instanceof HTMLTableCellElement) ||
        neighbor.target.tagName !== 'TH' ||
        neighbor.target.closest('table') !== table
      ) {
        continue;
      }

      // Вложенные цели не обрезают блок, а блок не изменяет размеры своих целей.
      if (
        highlight.target.contains(neighbor.target) ||
        neighbor.target.contains(highlight.target)
      ) {
        continue;
      }

      // Нас интересуют только цели справа, занимающие ту же вертикальную область.
      if (neighbor.left <= highlight.left) continue;

      const hasVerticalOverlap =
        highlight.top < neighbor.top + neighbor.height &&
        highlight.top + highlight.height > neighbor.top;

      if (!hasVerticalOverlap) continue;

      // Sticky-заголовок получает приоритет, а рамка слева заканчивается до него.
      right = Math.min(right, neighbor.left - TOUR_STEP_HIGHLIGHT_GAP);
    }

    highlight.width = Math.max(0, right - highlight.left);
  }

  // Потомки рисуются поверх родителей независимо от порядка шагов в туре.
  return separatedHighlights
    .filter(highlight => highlight.width > 0)
    .sort((left, right) => {
      const position = left.target.compareDocumentPosition(right.target);

      // DOM-порядок ставит блок раньше всех его вложенных рамок.
      if (position & Node.DOCUMENT_POSITION_FOLLOWING) return -1;
      if (position & Node.DOCUMENT_POSITION_PRECEDING) return 1;

      return 0;
    });
};

/**
 * Собирает кликабельные рамки для видимых целей активного тура.
 * @returns Выделения, привязанные к индексам существующих шагов тура.
 */
const createTourStepHighlights = (): ITourStepHighlight[] => {
  // Один проход сохраняет тот же порядок и индексы, что использует v-onboarding.
  const highlights = onboardingStore.activeTour.flatMap((step, index) => {
    // Все туры проекта используют стабильные data-tour-id селекторы.
    const selector = step.attachTo?.element;

    // Шаг без цели нельзя привязать к конкретному элементу интерфейса.
    if (!selector) return [];

    // На странице может присутствовать только часть шагов динамического тура.
    const target = document.querySelector(selector);

    // Отсутствующая цель не получает рамку быстрого перехода.
    if (!target) return [];

    // Видимая область учитывает viewport и вложенные scroll-контейнеры.
    const visibleBounds = getTourTargetVisibleBounds(target);

    // Невидимые цели и частично скрытые столбцы не оставляют рамку на границе.
    if (!visibleBounds || !isTableHeaderFullyVisible(target, visibleBounds)) {
      return [];
    }

    // Табличные заголовки получают внутренний отступ, чтобы рамка не заходила на соседние ячейки.
    const isTableHeader =
      target instanceof HTMLTableCellElement && target.tagName === 'TH';
    const highlightInset = isTableHeader
      ? TOUR_TABLE_HEADER_HIGHLIGHT_INSET
      : 0;

    // Радиус повторяет форму исходной цели, а у заголовков остается прямым.
    const targetStyle = window.getComputedStyle(target);
    const borderRadius = isTableHeader ? '0px' : targetStyle.borderRadius;

    // Заголовок шага используется в tooltip и доступном имени кнопки.
    return [
      {
        borderRadius,
        height: visibleBounds.bottom - visibleBounds.top - highlightInset * 2,
        index,
        left: visibleBounds.left + highlightInset,
        target,
        title: step.content.title,
        top: visibleBounds.top + highlightInset,
        width: visibleBounds.right - visibleBounds.left - highlightInset * 2
      }
    ];
  });

  // Соседние и sticky-заголовки получают независимые, не пересекающиеся области.
  return separateOverlappingTourStepHighlights(highlights);
};

/**
 * Синхронизирует рамки переходов с текущими координатами целей тура.
 * @returns Ничего не возвращает.
 */
const refreshTourStepHighlights = (): void => {
  // Текущий animation frame завершен и может быть запланирован снова.
  tourStepHighlightAnimationFrame = null;

  // После закрытия тура вспомогательный слой должен исчезнуть сразу.
  if (!onboardingStore.isTourRunning) {
    tourStepHighlights.value = [];

    return;
  }

  // Координаты пересчитываются из актуального DOM после scroll или resize.
  tourStepHighlights.value = createTourStepHighlights();
};

/**
 * Планирует один пересчет рамок на ближайший кадр браузера.
 * @returns Ничего не возвращает.
 */
const scheduleTourStepHighlightsRefresh = (): void => {
  // Частые scroll-события объединяются в один расчет на кадр.
  if (tourStepHighlightAnimationFrame !== null) return;

  // requestAnimationFrame выполняет чтение layout перед следующей отрисовкой.
  tourStepHighlightAnimationFrame = window.requestAnimationFrame(
    refreshTourStepHighlights
  );
};

/**
 * Находит вложенный scroll-контейнер под курсором за модальным слоем тура.
 * @param root - Окно текущего шага или корень страницы.
 * @param event - Координаты колеса мыши или тачпада.
 * @returns Видимый контейнер под курсором либо null.
 */
const findTourScrollContainer = (
  root: Element,
  event: WheelEvent
): HTMLElement | null => {
  let container: HTMLElement | null = null;

  // showModal делает фон inert: elementsFromPoint не возвращает его элементы.
  for (const element of [root, ...root.querySelectorAll('*')]) {
    // Слой тура и скрытые окна не должны перехватывать прокрутку страницы.
    if (
      !(element instanceof HTMLElement) ||
      tourDialog.value?.contains(element) ||
      element.closest('dialog:not([open]), [hidden], [inert]')
    ) {
      continue;
    }

    // Сначала отсеиваем элементы без переполнения, не вычисляя их стили.
    const overflowsX = element.scrollWidth > element.clientWidth;
    const overflowsY = element.scrollHeight > element.clientHeight;

    if (!overflowsX && !overflowsY) continue;

    const style = window.getComputedStyle(element);
    const isPage = element === document.scrollingElement;
    const scrollsX =
      overflowsX &&
      (isPage || TOUR_SCROLLABLE_OVERFLOW_VALUES.has(style.overflowX));
    const scrollsY =
      overflowsY &&
      (isPage || TOUR_SCROLLABLE_OVERFLOW_VALUES.has(style.overflowY));

    // overflow:hidden и clip не превращаем в доступную пользователю прокрутку.
    if ((!scrollsX && !scrollsY) || style.visibility === 'hidden') continue;

    const bounds = getTourTargetVisibleBounds(element);

    // Учитываем обрезку родителями, чтобы не прокручивать невидимые таблицы.
    if (
      bounds &&
      event.clientX >= bounds.left &&
      event.clientX < bounds.right &&
      event.clientY >= bounds.top &&
      event.clientY < bounds.bottom
    ) {
      // Потомки идут после родителей: вложенная таблица получает приоритет.
      container = element;
    }
  }

  return container;
};

/**
 * Передает прокрутку через слой тура, сохраняя блокировку фоновых действий.
 * @param event - Движение колеса мыши или тачпада поверх тура.
 * @returns Ничего не возвращает.
 */
const handleTourWheel = (event: WheelEvent): void => {
  // Ctrl+wheel остается масштабированием; карточка подсказки скроллится нативно.
  if (
    !onboardingStore.isTourRunning ||
    event.defaultPrevented ||
    event.ctrlKey ||
    (event.target instanceof Element && event.target.closest('.base-tour-step'))
  ) {
    return;
  }

  const step = onboardingStore.activeTour[onboardingStore.currentStep];
  const target = step && document.querySelector(step.attachTo.element);

  // Исчезнувшая цель не должна разрешать прокрутку произвольной части страницы.
  if (!target) return;

  const root = target.closest('dialog') ?? document.documentElement;
  let container = findTourScrollContainer(root, event);

  if (!container) return;

  // Shift+wheel соответствует горизонтальной прокрутке обычной мышью.
  let deltaX = event.deltaX;
  let deltaY = event.deltaY;

  if (event.shiftKey && deltaX === 0) {
    deltaX = deltaY;
    deltaY = 0;
  }

  // Firefox может передавать строки или страницы вместо CSS-пикселей.
  const lineHeight =
    Number.parseFloat(window.getComputedStyle(container).lineHeight) || 16;

  if (event.deltaMode === WheelEvent.DOM_DELTA_LINE) {
    deltaX *= lineHeight;
    deltaY *= lineHeight;
  } else if (event.deltaMode === WheelEvent.DOM_DELTA_PAGE) {
    deltaX *= container.clientWidth;
    deltaY *= container.clientHeight;
  }

  // Не даем браузеру дополнительно прокрутить фон за границами текущего окна.
  event.preventDefault();

  while (container && root.contains(container) && (deltaX || deltaY)) {
    const style = window.getComputedStyle(container);
    const isPage = container === document.scrollingElement;
    const left = container.scrollLeft;
    const top = container.scrollTop;

    // На границе вложенной таблицы остаток движения получает ее родитель.
    container.scrollBy({
      left:
        isPage || TOUR_SCROLLABLE_OVERFLOW_VALUES.has(style.overflowX)
          ? deltaX
          : 0,
      top:
        isPage || TOUR_SCROLLABLE_OVERFLOW_VALUES.has(style.overflowY)
          ? deltaY
          : 0,
      behavior: 'instant'
    });
    deltaX -= container.scrollLeft - left;
    deltaY -= container.scrollTop - top;

    // Уважение overscroll-behavior сохраняет изоляцию вложенных областей.
    if (style.overscrollBehaviorX !== 'auto') deltaX = 0;
    if (style.overscrollBehaviorY !== 'auto') deltaY = 0;

    container = container.parentElement;
  }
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
 * @param targetIndex - Индекс шага, сохраненный в кликабельной рамке.
 * @returns Promise, завершающийся после выбора доступного шага.
 */
const goToHighlightedTourStep = async (targetIndex: number): Promise<void> => {
  // Направление нужно для корректного поиска соседнего шага при изменении DOM.
  const direction =
    targetIndex >= onboardingStore.currentStep ? (1 as const) : (-1 as const);

  // Используем общую проверку видимости, как у кнопок «Назад» и «Далее».
  await setVisibleTourStep(targetIndex, direction);

  // После возможной прокрутки Popper координаты рамок уточняются на кадре.
  scheduleTourStepHighlightsRefresh();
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

/** Продвигает активный тур и завершает его после последнего видимого шага. */
const goToNextVisibleTourStep = async (index: number): Promise<void> => {
  const tour = onboardingStore.activeTour;
  if (!onboardingStore.isTourRunning || index !== onboardingStore.currentStep)
    return;

  // «Закрыть» завершает тур сразу, без ожидания следующей цели.
  if (!hasNextVisibleTourStep(index)) {
    onFinish();
    return;
  }

  const nextIndex = await resolveVisibleTourStepIndex(index + 1, 1);

  // Результат ожидания относится только к тому туру и шагу, с которых начался переход.
  if (
    !onboardingStore.isTourRunning ||
    onboardingStore.activeTour !== tour ||
    onboardingStore.currentStep !== index
  )
    return;

  if (nextIndex === -1) {
    onFinish();
    return;
  }

  goToStep(nextIndex);
  onboardingStore.currentStep = nextIndex;
};

/** Выполняет туровую навигацию и блокирует действие клавиши под туром. */
const handleGlobalKeydown = (event: KeyboardEvent): void => {
  // Новый Enter после потери фокуса начинает независимое нажатие.
  if (event.key === 'Enter' && !event.repeat) tourEnterPressed = false;

  if (
    (!onboardingStore.isTourRunning &&
      !(event.key === 'Enter' && tourEnterPressed)) ||
    !['Enter', 'Escape', 'ArrowLeft', 'ArrowRight'].includes(event.key)
  )
    return;

  // Одно нажатие Enter выполняет один переход либо закрывает последний шаг.
  event.preventDefault();
  event.stopImmediatePropagation();

  if (event.key === 'Enter') {
    tourEnterPressed = true;
    if (event.repeat) return;
  }

  if (event.key === 'Escape') {
    onFinish();
  } else if (event.key === 'ArrowLeft') {
    void goToPreviousVisibleTourStep(onboardingStore.currentStep);
  } else {
    void goToNextVisibleTourStep(onboardingStore.currentStep);
  }
};

/** Не передаёт кнопке под туром отпускание Enter, обработанного туром. */
const handleTourKeyup = (event: KeyboardEvent): void => {
  if (event.key !== 'Enter' || !tourEnterPressed) return;

  // После закрытия диалога фокус уже мог вернуться на кнопку помощи.
  tourEnterPressed = false;
  event.preventDefault();
  event.stopImmediatePropagation();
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

/** Закрывает тур и освобождает верхний слой для исходного окна. */
const onFinish = (): void => {
  // Библиотека также отправляет finish при очистке уже остановленного тура.
  if (!onboardingStore.isTourRunning) return;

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
      document.addEventListener('wheel', handleTourWheel, {
        capture: true,
        passive: false
      });
      window.addEventListener('resize', scheduleTourStepHighlightsRefresh);
      document.addEventListener(
        'scroll',
        scheduleTourStepHighlightsRefresh,
        true
      );
      await nextTick();
      // Открываем туровый диалог в верхнем слое, чтобы он отображался поверх всех других диалогов
      if (tourDialog.value && !tourDialog.value.open) {
        tourDialog.value.showModal();
      }
      start();
      onboardingStore.currentStep = 0;
      await setVisibleTourStep(0, 1);
      scheduleTourStepHighlightsRefresh();
    } else {
      document.removeEventListener('wheel', handleTourWheel, true);
      window.removeEventListener('resize', scheduleTourStepHighlightsRefresh);
      document.removeEventListener(
        'scroll',
        scheduleTourStepHighlightsRefresh,
        true
      );
      tourStepHighlights.value = [];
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
  window.addEventListener('keydown', handleGlobalKeydown, true);
  window.addEventListener('keyup', handleTourKeyup, true);
  // Фаза захвата, чтобы мы перехватывали до обработчиков компонентов
  document.addEventListener('click', handleTourClick, true);
  document.addEventListener('mousedown', handleTourClick, true);
  document.addEventListener('pointerdown', handleTourClick, true);
});

onUnmounted(() => {
  window.removeEventListener('keydown', handleGlobalKeydown, true);
  window.removeEventListener('keyup', handleTourKeyup, true);
  document.removeEventListener('wheel', handleTourWheel, true);
  window.removeEventListener('resize', scheduleTourStepHighlightsRefresh);
  document.removeEventListener(
    'scroll',
    scheduleTourStepHighlightsRefresh,
    true
  );
  document.removeEventListener('click', handleTourClick, true);
  document.removeEventListener('mousedown', handleTourClick, true);
  document.removeEventListener('pointerdown', handleTourClick, true);

  if (tourStepHighlightAnimationFrame !== null) {
    window.cancelAnimationFrame(tourStepHighlightAnimationFrame);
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

.tour-step-highlights {
  position: fixed;
  inset: 0;
  z-index: 15;
  pointer-events: none;
}

.tour-step-highlight {
  position: fixed;
  box-sizing: border-box;
  padding: 0;
  border: 1px solid var(--text-brand);
  background-color: transparent;
  pointer-events: auto;
  cursor: pointer;
  transition:
    background-color 0.2s ease,
    border-color 0.2s ease,
    box-shadow 0.2s ease;
}

.tour-step-highlight:hover,
.tour-step-highlight:focus-visible {
  border-color: var(--text-link);
  background-color: color-mix(in srgb, var(--text-link) 6%, transparent);
  box-shadow: inset 0 0 0 1px var(--text-link);
  outline: none;
}

[data-column-choice] {
  cursor: pointer;
  transition: background-color 0.2s ease;
}

[data-column-choice-selected='false'] {
  box-shadow: none !important;
}

[data-column-choice-selected='true'] {
  box-shadow: inset 0 0 0 2px var(--text-brand) !important;
}

[data-column-choice-selected='true']:hover,
[data-column-choice-selected='true']:focus-visible {
  background-color: color-mix(
    in srgb,
    var(--text-link) 6%,
    var(--surface-overlay)
  ) !important;
  box-shadow: inset 0 0 0 2px var(--text-link) !important;
  outline: none;
}

[data-column-choice-selected='false']:focus-visible {
  background-color: color-mix(
    in srgb,
    var(--text-link) 6%,
    var(--surface-overlay)
  ) !important;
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

/* Длинные описания расширяем в пределах окна, сохраняя отступы по краям. */
.base-tour_wide {
  width: 560px;
  max-width: calc(100vw - 32px);
  box-sizing: border-box;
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
