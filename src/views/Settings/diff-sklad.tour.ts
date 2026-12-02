import type { TourStep } from '@/stores/onboarding';

/**
 * @title Дефицит на складе
 * @type Страница
 */
export const diffSkladTour: TourStep[] = [
  {
    attachTo: { element: '[data-tour-id="DiffSklad-Main"]' },
    content: {
      title: 'Дефицит на складе',
      description: 'Настройка минимального и рекомендуемого запаса на складе.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="DiffSklad-Field-MinRemainder"]' },
    content: {
      title: 'Минимальный остаток (месячное потребление)',
      description: 'Укажите нижнюю норму запаса на складе.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="DiffSklad-Field-RecommendedRemainder"]'
    },
    content: {
      title: 'Рекомендуемый остаток (месячное потребление)',
      description: 'Укажите целевой уровень запаса на складе.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="DiffSklad-Button-Obnovit-1"]' },
    content: {
      title: 'Обновить',
      description:
        'Сохраняет значения обоих полей. Кнопка доступна после изменения хотя бы одного значения при наличии права на редактирование.'
    }
  }
];
