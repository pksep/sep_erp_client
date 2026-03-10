import { defineStore } from 'pinia';
import { ref, computed } from 'vue';

export interface TourStep {
  attachTo: { element: string } | { element: string };
  content: {
    title: string;
    description: string;
  };
  options?: any;
}

export const useOnboardingStore = defineStore('onboarding', () => {
  const activeTour = ref<TourStep[]>([]);
  const isTourRunning = ref(false);
  const currentStep = ref(0);

  // Хранилище зарегистрированных туров: Map<ContextId, TourSteps[]>
  const registeredTours = ref<Map<string, TourStep[]>>(new Map());

  // Геттеры
  const getActiveTour = computed(() => activeTour.value);
  const getIsTourRunning = computed(() => isTourRunning.value);
  const getCurrentStep = computed(() => currentStep.value);

  // Действия
  const registerTour = (id: string, steps: TourStep[]) => {
    registeredTours.value.set(id, steps);
  };

  const unregisterTour = (id: string) => {
    registeredTours.value.delete(id);
  };

  const runTour = (tourId?: string) => {
    if (tourId && registeredTours.value.has(tourId)) {
      const allSteps = registeredTours.value.get(tourId)!;

      const visibleSteps = allSteps.filter(step => {
        const selector = step.attachTo?.element;
        if (!selector) return true;
        return !!document.querySelector(selector);
      });

      activeTour.value = visibleSteps;
      currentStep.value = 0;
      isTourRunning.value = visibleSteps.length > 0;
    }
  };

  const stopTour = () => {
    isTourRunning.value = false;
    activeTour.value = [];
    currentStep.value = 0;
  };

  return {
    activeTour,
    isTourRunning,
    currentStep,
    registeredTours,
    getActiveTour,
    getIsTourRunning,
    getCurrentStep,
    registerTour,
    unregisterTour,
    runTour,
    stopTour
  };
});
