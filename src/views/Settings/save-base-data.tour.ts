import type { TourStep } from '@/stores/onboarding';

/**
 * @title Сохранение баз данных
 * @type Страница
 */
export const saveBaseDataTour: TourStep[] = [
  {
    attachTo: { element: '[data-tour-id="SaveBaseData-Main"]' },
    content: {
      title: 'Сохранение баз данных',
      description: 'Основные элементы страницы «Сохранение баз данных».'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="SaveBaseData-Button-GenerirovatNovuyu-1"]'
    },
    content: {
      title: 'Генерировать новую',
      description: 'Выполняет действие «Генерировать новую».'
    }
  },
  {
    attachTo: { element: '[data-tour-id="SaveBaseData-Button-Zapustit-2"]' },
    content: {
      title: 'Запустить',
      description: 'Выполняет действие «Запустить».'
    }
  },
  {
    attachTo: { element: '[data-tour-id="SaveBaseData-Button-Udalit-3"]' },
    content: {
      title: 'Удалить',
      description: 'Удаление выбранной записи.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="SaveBaseData-Button-Skachat-4"]' },
    content: {
      title: 'Скачать',
      description: 'Выполняет действие «Скачать».'
    }
  },
  {
    attachTo: { element: '[data-tour-id="SaveBaseData-Button-Sohranit-5"]' },
    content: {
      title: 'Сохранить',
      description: 'Сохранение внесённых изменений.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="BaseTable-Column-Element-1"]' },
    content: {
      title: '№',
      description: 'Порядковый номер в списке.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="BaseTable-Column-DataIVremya-2"]' },
    content: {
      title: 'Дата и время',
      description: 'Дата и время выполнения действия.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="BaseTable-Column-PolnoeNazvanie-3"]' },
    content: {
      title: 'Полное название',
      description: 'Полное название для текущей записи.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="BaseTable-Column-Razmer-4"]' },
    content: {
      title: 'Размер',
      description: 'Размер для текущей записи.'
    }
  }
];
