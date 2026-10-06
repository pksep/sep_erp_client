import type { TourStep } from '@/stores/onboarding';

/**
 * @title База инструмента и оснастки
 * @type Страница
 */
export const instrOsnastPageTour: TourStep[] = [
  {
    attachTo: { element: '[data-tour-id="InstrOsnastPage-Main"]' },
    content: {
      title: 'База инструмента и оснастки',
      description: 'Основные элементы страницы «База инструмента и оснастки».'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="InstrOsnastPage-Button-SozdatTip-1"]'
    },
    content: {
      title: 'Создать тип',
      description: 'Выполняет действие «Создать тип».'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="InstrOsnastPage-Button-SozdatPodtip-2"]'
    },
    content: {
      title: 'Создать подтип',
      description: 'Выполняет действие «Создать подтип».'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="InstrOsnastPage-Button-Redaktirovat-3"]'
    },
    content: {
      title: 'Редактировать',
      description:
        'Изменение параметров выбранной позиции. Требуется выбор записи в таблице.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="InstrOsnastPage-Button-Arhiv-4"]' },
    content: {
      title: 'Архив',
      description:
        'Перемещение выбранной позиции в архив. Требуется выбор записи в таблице.'
    }
  }
];
