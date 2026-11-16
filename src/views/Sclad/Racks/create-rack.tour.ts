import type { TourStep } from '@/stores/onboarding';

/**
 * @title Создать стеллаж
 * @type Страница
 */
export const createRackTour: TourStep[] = [
  {
    attachTo: { element: '[data-tour-id="CreateRack-Main"]' },
    content: {
      title: 'Создать стеллаж',
      description:
        'Задайте размеры стеллажа и расположение ячеек, затем сохраните стеллаж.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="CreateRack-Main"] [data-tour-id="CreatorRack-Depth"]'
    },
    content: {
      title: 'Глубина',
      description: 'Глубина стеллажа. Введите значение не меньше 1.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="CreateRack-Main"] [data-tour-id="CreatorRack-Columns"]'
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
        '[data-tour-id="CreateRack-Main"] [data-tour-id="CreatorRack-Rows"]'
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
        '[data-tour-id="CreateRack-Main"] [data-tour-id="CreatorRack-Layout"]'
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
        '[data-tour-id="CreateRack-Main"] [data-tour-id="CreatorRack-Width"]'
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
        '[data-tour-id="CreateRack-Main"] [data-tour-id="CreatorRack-Height"]'
    },
    content: {
      title: 'Высота ряда',
      description: 'Высота выбранного ряда. Введите значение не меньше 1.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="CreateRack-Main"] [data-tour-id="CreatorRack-Cell"]'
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
        '[data-tour-id="CreateRack-Main"] [data-tour-id="ButtonSaveAndCancel-Button-Otmenit-1"]'
    },
    content: {
      title: 'Отменить',
      description: 'Возвращает к списку стеллажей без сохранения изменений.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="CreateRack-Main"] [data-tour-id="ButtonSaveAndCancel-Button-Sohranit-2"]'
    },
    content: {
      title: 'Сохранить',
      description:
        'Сохраняет заполненные данные и создаёт стеллаж. После сохранения откроется страница редактирования.'
    }
  }
];
