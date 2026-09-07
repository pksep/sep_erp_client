import type { TourStep } from '@/stores/onboarding';
/**
 * @title Просрочка расчётного начала работ, ч
 * @type Страница
 */
export const calculatedStartDelayTour: TourStep[] = [
  {
    attachTo: {
      element: '[data-tour-id="TableOperation-ThCalculatedStartTimeDelay"]'
    },
    content: {
      title: 'Просрочка расчётного начала работ, ч',
      description:
        'Расчётное начало работ минус начало работ той же операции, в рабочих часах. Если одной из дат нет, отображается прочерк.'
    }
  }
];
