import type { TourStep } from '@/stores/onboarding';

/**
 * @title Базы материалов
 * @type Страница
 */
export const materialsPageTour: TourStep[] = [
  {
    attachTo: { element: '[data-tour-id="MaterialsPage-Main"]' },
    content: {
      title: 'Базы материалов',
      description: 'Основные элементы страницы «Базы материалов».'
    }
  },
  {
    attachTo: { element: '[data-tour-id="MaterialsPage-Button-SozdatTip-1"]' },
    content: {
      title: 'Создать тип',
      description: 'Выполняет действие «Создать тип».'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="MaterialsPage-Button-SozdatPodtip-2"]'
    },
    content: {
      title: 'Создать подтип',
      description: 'Выполняет действие «Создать подтип».'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="MaterialsPage-Button-Redaktirovat-3"]'
    },
    content: {
      title: 'Редактировать',
      description:
        'Изменение параметров выбранной позиции. Требуется выбор строки в таблице.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="MaterialsPage-Button-Arhiv-4"]' },
    content: {
      title: 'Архив',
      description:
        'Перемещение выбранной позиции в архив. Требуется выбор строки в таблице.'
    }
  }
];
