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
    attachTo: { element: '[data-tour-id="BaseTable-Column-Element-1"]' },
    content: {
      title: '№',
      description: 'Порядковый номер строки в таблице.'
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
  },
  {
    attachTo: {
      element: '[data-tour-id="SaveBaseData-Button-GenerirovatNovuyu-1"]'
    },
    content: {
      title: 'Генерировать новую',
      description:
        'Создаёт резервную копию текущей базы данных. После успешного создания копия появляется в списке.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="SaveBaseData-Button-Zapustit-2"]' },
    content: {
      title: 'Запустить',
      description:
        'Восстанавливает рабочую базу данных из выбранной копии. Изменения, внесённые после создания этой копии, будут потеряны.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="SaveBaseData-Button-Udalit-3"]' },
    content: {
      title: 'Удалить',
      description:
        'Удаляет с сервера файл резервной копии, выбранной в таблице. Удаление запускается сразу после нажатия кнопки.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="SaveBaseData-Button-Skachat-4"]' },
    content: {
      title: 'Скачать',
      description:
        'Скачивает файл резервной копии, выбранной в таблице. Для скачивания используется имя из столбца «Полное название».'
    }
  },
  {
    attachTo: { element: '[data-tour-id="SaveBaseData-Button-Sohranit-5"]' },
    content: {
      title: 'Сохранить',
      description: 'Сохранение внесённых изменений.'
    }
  }
];
