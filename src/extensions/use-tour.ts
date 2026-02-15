import { onMounted, onUnmounted } from 'vue';
import { useOnboardingStore, TourStep } from '@/stores/onboarding';

export const useTour = (tourId: string, steps: TourStep[]) => {
  const store = useOnboardingStore();

  onMounted(() => {
    store.registerTour(tourId, steps);
  });

  onUnmounted(() => {
    store.unregisterTour(tourId);
  });

  const startThisTour = () => {
    store.runTour(tourId);
  };

  return {
    startThisTour
  };
};
