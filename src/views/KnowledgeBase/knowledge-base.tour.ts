import type { TourStep } from '@/stores/onboarding';

/**
 * @title База знаний
 * @type Страница
 */
export const knowledgeBaseTour: TourStep[] = [
  {
    attachTo: { element: '[data-tour-id="KnowledgeBase-Navigation"]' },
    content: {
      title: 'Документы и разделы',
      description:
        'Используйте поиск для быстрого перехода к документу, а кнопку «+» — для создания документа или раздела.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="KnowledgeBase-Workspace"]' },
    content: {
      title: 'Рабочая область',
      description:
        'Здесь будет открываться содержимое выбранного документа базы знаний.'
    }
  }
];
