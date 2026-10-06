import type { TourStep } from '@/stores/onboarding';

/**
 * @title База оборудования
 * @type Страница
 */
export const baseOborudTour: TourStep[] = [
  {
    attachTo: { element: '[data-tour-id="BaseOborud-Main"]' },
    content: {
      title: 'База оборудования',
      description: 'Основные элементы страницы «База оборудования».'
    }
  },
  {
    attachTo: { element: '[data-tour-id="BaseOborud-Button-SozdatTip-1"]' },
    content: {
      title: 'Создать тип',
      description: 'Выполняет действие «Создать тип».'
    }
  },
  {
    attachTo: { element: '[data-tour-id="BaseOborud-Button-SozdatPodtip-2"]' },
    content: {
      title: 'Создать подтип',
      description: 'Выполняет действие «Создать подтип».'
    }
  },
  {
    attachTo: { element: '[data-tour-id="BaseOborud-Button-Redaktirovat-3"]' },
    content: {
      title: 'Редактировать',
      description:
        'Изменение параметров выбранной позиции. Требуется выбор строки в таблице.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="BaseOborud-Button-Arhiv-4"]' },
    content: {
      title: 'Архив',
      description:
        'Перемещение выбранной позиции в архив. Требуется выбор строки в таблице.'
    }
  }
];
