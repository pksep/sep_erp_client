import { readonly, ref } from 'vue';
import { isNavigationFailure, NavigationFailureType } from 'vue-router';
import type { Router } from 'vue-router';
import type { IPageLoad, IPageLoader } from './interface/page-loader.interface';

const ANIMATION_DURATION_MS = 500;
const isLoading = ref(false);
const isLoaded = ref(false);
const loader: IPageLoader = {
  isLoading: readonly(isLoading),
  isLoaded: readonly(isLoaded)
};

let activeLoad: IPageLoad | null = null;
let settleTimer: ReturnType<typeof setTimeout> | null = null;
let animationTimer: ReturnType<typeof setTimeout> | null = null;

/** Отменяет запланированное завершение загрузки перед следующим запросом. */
function clearSettleTimer(): void {
  // Последовательные запросы страницы должны завершаться одним показом Loader.
  if (settleTimer !== null) clearTimeout(settleTimer);

  settleTimer = null;
}

/** Сбрасывает загрузку и анимацию при отмене перехода или отключении router. */
function resetPageLoader(): void {
  // Ответы прежней страницы больше не управляют текущим индикатором.
  clearSettleTimer();

  if (animationTimer !== null) clearTimeout(animationTimer);

  animationTimer = null;
  activeLoad = null;
  isLoading.value = false;
  isLoaded.value = false;
}

/** Начинает независимую загрузку следующей страницы. */
function startPageLoad(path: string): void {
  // Быстрый переход заменяет предыдущую загрузку без ожидания её ответов.
  resetPageLoader();

  activeLoad = {
    path,
    pendingRequests: 0,
    isNavigating: true,
    startedAt: Date.now()
  };
  isLoading.value = true;
}

/** Дожидается монтирования страницы и продолжений последовательных запросов. */
function schedulePageLoaded(load: IPageLoad): void {
  // Переход и все начальные запросы должны завершиться до скрытия Loader.
  if (activeLoad !== load || load.isNavigating || load.pendingRequests > 0) {
    return;
  }

  clearSettleTimer();

  // Следующая задача выполняется после Vue-render и Promise-продолжений API.
  settleTimer = setTimeout((): void => {
    settleTimer = null;

    if (activeLoad !== load || load.pendingRequests > 0) return;

    activeLoad = null;
    isLoading.value = false;

    // Сохраняем существующую завершающую анимацию верхней полосы.
    if (Date.now() - load.startedAt >= ANIMATION_DURATION_MS) {
      isLoaded.value = true;
      animationTimer = setTimeout((): void => {
        isLoaded.value = false;
        animationTimer = null;
      }, ANIMATION_DURATION_MS);
    }
  }, 0);
}

/** Регистрирует начальный запрос и возвращает безопасное завершение для finally. */
export function startPageRequest(): () => void {
  // Фоновые запросы после готовности страницы не открывают общий Loader снова.
  const load = activeLoad;
  let finished = false;

  if (load) {
    clearSettleTimer();
    load.pendingRequests += 1;
  }

  return (): void => {
    // Повторное завершение и ответы старого маршрута не меняют новую загрузку.
    if (!load || finished) return;

    finished = true;
    load.pendingRequests -= 1;
    schedulePageLoaded(load);
  };
}

/** Подключает общий Loader до первого перехода, включая прямое открытие URL. */
export function installPageLoader(router: Router): () => void {
  // До разрешения начального маршрута приложение уже может показать Loader.
  if (!router.currentRoute.value.matched.length) {
    startPageLoad(router.currentRoute.value.fullPath);
  }

  const removeBeforeEach = router.beforeEach((to, from): void => {
    // Фильтры и пагинация в query сохраняют собственные индикаторы страницы.
    if (to.path === from.path && from.matched.length) return;

    startPageLoad(to.fullPath);
  });

  const removeAfterEach = router.afterEach((to, _from, failure): void => {
    const load = activeLoad;

    if (!load || load.path !== to.fullPath) return;

    if (failure) {
      // Повторный push текущего URL не отменяет ещё загружающиеся данные страницы.
      if (isNavigationFailure(failure, NavigationFailureType.duplicated)) {
        return;
      }

      resetPageLoader();

      return;
    }

    // afterEach предшествует mounted: запросы появившейся страницы ещё учитываются.
    load.isNavigating = false;
    schedulePageLoaded(load);
  });

  const removeErrorHandler = router.onError((_error, to): void => {
    // Ошибка загрузки компонента не оставляет блокирующий диалог поверх приложения.
    if (activeLoad?.path === to.fullPath) resetPageLoader();
  });

  return (): void => {
    // Освобождаем обработчики и таймеры вместе с владельцем router.
    removeBeforeEach();
    removeAfterEach();
    removeErrorHandler();
    resetPageLoader();
  };
}

/** Возвращает одно состояние для общего Loader и существующей верхней полосы. */
const usePageLoader = (): IPageLoader => {
  // Повторное использование composable не добавляет обработчики навигации.
  return loader;
};

export default usePageLoader;
