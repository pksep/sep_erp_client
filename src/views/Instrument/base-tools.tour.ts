import { TourStep } from '@/stores/onboarding';

export const baseToolsTour: TourStep[] = [
  {
    attachTo: { element: '[data-tour-id="BaseTools-Main"]' },
    content: {
      title: 'База инструмента и оснастки',
      description:
        'Здесь вы можете управлять каталогом инструментов, оснастки и мерительного инструмента. Справочник разделен на три уровня вложенности.'
    }
  },

  // --- Фильтры ---
  {
    attachTo: { element: '[data-tour-id="Filter-Attention"]' },
    content: {
      title: 'Фильтр по отметке',
      description:
        'Показывает только те позиции, на которые стоит обратить внимание (помечены восклицательным знаком).'
    }
  },
  {
    attachTo: { element: '[data-tour-id="Filter-Date"]' },
    content: {
      title: 'Сортировка по дате',
      description: 'Упорядочивает список инструментов по дате их создания.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="Filter-Own"]' },
    content: {
      title: 'Показать мои',
      description:
        'Оставляет в списке только те инструменты, которые создали вы.'
    }
  },

  // --- Переключатель (Switch) ---
  {
    attachTo: { element: '[data-tour-id="BaseTools-InstanceSwitch"]' },
    content: {
      title: 'Категория инструмента',
      description:
        'Переключайтесь между обычным инструментом, оснасткой и мерительным инструментом.'
    }
  },

  // --- Таблица Типов ---
  {
    attachTo: { element: '[data-tour-id="BaseTools-TableType-Search"]' },
    content: {
      title: 'Поиск по типу',
      description: 'Быстрый поиск нужной категории инструмента.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="BaseTools-TableType-Title"]' },
    content: {
      title: 'Тип (Категория)',
      description:
        'Верхний уровень классификации. Например: Режущий, Абразивный, Слесарный.'
    }
  },

  // --- Таблица Подтипов ---
  {
    attachTo: { element: '[data-tour-id="BaseTools-TableSubtype-Search"]' },
    content: {
      title: 'Поиск по подтипу',
      description: 'Поиск конкретной группы инструментов.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="BaseTools-TableSubtype-Title"]' },
    content: {
      title: 'Подтип',
      description:
        'Более детальная группа внутри типа. Например: Сверла, Фрезы, Напильники.'
    }
  },

  // --- Таблица Инструментов ---
  {
    attachTo: { element: '[data-tour-id="BaseTools-TableInstrument-Search"]' },
    content: {
      title: 'Поиск инструмента',
      description: 'Поиск конкретной позиции по названию или характеристикам.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="BaseTools-TableInstrument-Title"]' },
    content: {
      title: 'Наименование (Марка/Типоразмер)',
      description:
        'Конечная позиция справочника: конкретная модель, марка или размер инструмента.'
    }
  },

  // --- Кнопки действий ---
  {
    attachTo: { element: '[data-tour-id="BaseTools-CreateBtn"]' },
    content: {
      title: 'Создать',
      description: 'Добавление совершенно нового инструмента в базу.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="BaseTools-CreateCopyBtn"]' },
    content: {
      title: 'Создать копированием',
      description:
        'Создание новой позиции на основе уже существующей (выберите инструмент в третьей таблице перед нажатием).'
    }
  },
  {
    attachTo: { element: '[data-tour-id="BaseTools-EditBtn"]' },
    content: {
      title: 'Редактировать',
      description: 'Изменение параметров выбранного инструмента.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="BaseTools-ArchiveBtn"]' },
    content: {
      title: 'Архив',
      description: 'Перенос неиспользуемого инструмента в архив.'
    }
  }
];
