import tourActionDescriptions from '@/extensions/tour-action-descriptions.json';
import type { TourStep } from '@/stores/onboarding';

/**
 * @title Редактирование стеллажа
 * @type Страница
 */
export const editRackTour: TourStep[] = [
  {
    attachTo: { element: '[data-tour-id="EditRack-Main"]' },
    content: {
      title: 'Редактирование стеллажа',
      description:
        'Измените размеры стеллажа и расположение ячеек, затем сохраните изменения. Здесь также можно напечатать этикетки ячеек.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="EditRack-Main"] [data-tour-id="CreatorRack-Depth"]'
    },
    content: {
      title: 'Глубина',
      description: 'Глубина стеллажа. Введите значение не меньше 1.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="EditRack-Main"] [data-tour-id="CreatorRack-Columns"]'
    },
    content: {
      title: 'Кол-во полок',
      description:
        'Количество ячеек по горизонтали. Изменение значения перестраивает схему стеллажа. Допустимые значения — от 1 до 1000.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="EditRack-Main"] [data-tour-id="CreatorRack-Rows"]'
    },
    content: {
      title: 'Кол-во рядов',
      description:
        'Количество рядов ячеек по вертикали. Изменение значения перестраивает схему стеллажа. Допустимые значения — от 1 до 1000.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="EditRack-Main"] [data-tour-id="CreatorRack-Layout"]'
    },
    content: {
      title: 'Схема стеллажа',
      description:
        'Схема расположения ячеек стеллажа. В заголовке задаётся ширина ячеек, в первом столбце — высота рядов.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="EditRack-Main"] [data-tour-id="CreatorRack-Width"]'
    },
    content: {
      title: 'Ширина ячеек',
      description:
        'Ширина ячеек в выбранном столбце. Значение применяется ко всем рядам этого столбца. Введите значение не меньше 1.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="EditRack-Main"] [data-tour-id="CreatorRack-Height"]'
    },
    content: {
      title: 'Высота ряда',
      description: 'Высота выбранного ряда. Введите значение не меньше 1.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="EditRack-Main"] [data-tour-id="CreatorRack-Cell"]'
    },
    content: {
      title: 'Адрес ячейки',
      description:
        'Адрес ячейки: «П» и номер ряда, затем номер ячейки в ряду. Ряды нумеруются снизу вверх, ячейки — слева направо.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="EditRack-Main"] [data-tour-id="ButtonSaveAndCancel-Button-Otmenit-1"]'
    },
    content: {
      title: 'Отменить',
      description: 'Возвращает к списку стеллажей без сохранения изменений.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="EditRack-Main"] [data-tour-id="ButtonSaveAndCancel-Button-Sohranit-2"]'
    },
    content: {
      title: 'Сохранить',
      description: 'Сохраняет изменения стеллажа.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="EditRack-Main"] [data-tour-id="ButtonSaveAndCancel-Button-Pechat-3"]'
    },
    content: {
      title: 'Печать',
      description: `${tourActionDescriptions.printDirectly} В печатную форму попадут этикетки с адресами и QR-кодами ячеек стеллажа.`
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="EditRack-Main"] [data-tour-id="ButtonSaveAndCancel-Button-Arhiv-4"]'
    },
    content: {
      title: 'Архив',
      description: 'Открывает модальное окно переноса стеллажа в архив.'
    }
  }
];
