import type { TourStep } from '@/stores/onboarding';
/**
 * @title Просрочка расчётного начала работ, чч:мм
 * @type Страница
 */
export const calculatedStartDelayTour: TourStep[] = [
  {
    attachTo: {
      element: '[data-tour-id="TableOperation-ThCalculatedStartTimeDelay"]'
    },
    content: {
      title: 'Просрочка расчётного начала работ, чч:мм',
      description:
        '<a href="https://pksep.github.io/erp_docs/guide/formulas/0001-formulas.html#delay-calculated-start-time" target="_blank" rel="noopener noreferrer">Количество часов</a> просрочки относительно расчётного начала работ.'
    }
  }
];
