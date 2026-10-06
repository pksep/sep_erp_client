import type { TourStep } from '@/stores/onboarding';

/**
 * @title База непроизводственной техники и инвентаря
 * @type Страница
 */
export const baseTechInvPageTour: TourStep[] = [
  {
    attachTo: { element: '[data-tour-id="BaseTechInvPage-Main"]' },
    content: {
      title: 'База непроизводственной техники и инвентаря',
      description:
        'Основные элементы страницы «База непроизводственной техники и инвентаря».'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="BaseTechInvPage-Button-SozdatTip-1"]'
    },
    content: {
      title: 'Создать тип',
      description: 'Выполняет действие «Создать тип».'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="BaseTechInvPage-Button-SozdatPodtip-2"]'
    },
    content: {
      title: 'Создать подтип',
      description: 'Выполняет действие «Создать подтип».'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="BaseTechInvPage-Button-Redaktirovat-3"]'
    },
    content: {
      title: 'Редактировать',
      description:
        'Изменение параметров выбранной позиции. Требуется выбор позиции в таблице.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="BaseTechInvPage-Button-Arhiv-4"]' },
    content: {
      title: 'Архив',
      description:
        'Перемещение выбранной позиции в архив. Требуется выбор позиции в таблице.'
    }
  }
];
