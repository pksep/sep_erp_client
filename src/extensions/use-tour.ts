import { onMounted, onUnmounted, toValue } from 'vue';
import type { MaybeRefOrGetter } from 'vue';
import { useOnboardingStore } from '@/stores/onboarding';
import type { TourStep } from '@/stores/onboarding';

/**
 * Регистрирует тур и возвращает обработчик запуска для текущего компонента.
 * @param tourId - Уникальный идентификатор тура.
 * @param steps - Статичный или вычисляемый список шагов тура.
 */
export const useTour = (
  tourId: string,
  steps: MaybeRefOrGetter<TourStep[]>
) => {
  const store = useOnboardingStore();

  /**
   * Возвращает актуальный список шагов тура.
   */
  const getCurrentSteps = (): TourStep[] => {
    // toValue поддерживает обычный массив, ref, computed и getter.
    const currentSteps = toValue(steps);

    // Часть таблиц и полей зависит от выбранного режима или прав доступа.
    // Сохраняем такие шаги в документации, но не запускаем их вне DOM.
    if (typeof document === 'undefined') return currentSteps;

    return currentSteps.filter(step => {
      try {
        return Boolean(document.querySelector(step.attachTo.element));
      } catch {
        return false;
      }
    });
  };

  /**
   * Регистрирует актуальную версию тура в store.
   */
  const registerCurrentTour = (): void => {
    // Перед регистрацией берем свежий список шагов из переданного источника.
    store.registerTour(tourId, getCurrentSteps());
  };

  onMounted(() => {
    registerCurrentTour();
  });

  onUnmounted(() => {
    store.unregisterTour(tourId);
  });

  /**
   * Запускает тур с шагами, актуальными на момент запуска.
   */
  const startThisTour = (): void => {
    // Повторная регистрация нужна для динамических туров с изменяемым порядком.
    registerCurrentTour();
    store.runTour(tourId);
  };

  return {
    startThisTour
  };
};
