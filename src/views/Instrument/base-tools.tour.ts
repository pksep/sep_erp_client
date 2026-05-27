import { TourStep } from '@/stores/onboarding';

export const baseToolsTour: TourStep[] = [
  {
    attachTo: { element: '[data-tour-id="BaseTools-Main"]' },
    content: {
      title: 'База инструмента и оснастки',
      description:
        'Раздел для ведения справочника инструмента, оснастки и средств измерения. Структура включает три уровня: тип, подтип и конкретная позиция (марка или типоразмер).'
    }
  },
  {
    attachTo: { element: '[data-tour-id="Filter-Attention"]' },
    content: {
      title: 'Отметка',
      description:
        'Фильтр отображает только позиции, отмеченные пользователем как требующие внимания.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="Filter-Date"]' },
    content: {
      title: 'Дата',
      description: 'Сортировка списка инструментов по дате их создания.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="Filter-Own"]' },
    content: {
      title: 'Мои инструменты',
      description:
        'Отображает только те позиции, которые были добавлены текущим пользователем.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="BaseTools-InstanceSwitch"]' },
    content: {
      title: 'Категория',
      description:
        'Переключение между инструментом, оснасткой и измерительным инструментом.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="BaseTools-TableType-Search"]' },
    content: {
      title: 'Поиск по типу',
      description: 'Поиск по категориям инструмента.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="BaseTools-TableType-Title"]' },
    content: {
      title: 'Тип',
      description:
        'Верхний уровень классификации инструмента (например: режущий, абразивный, слесарный).'
    }
  },
  {
    attachTo: { element: '[data-tour-id="BaseTools-TableSubtype-Search"]' },
    content: {
      title: 'Поиск по подтипу',
      description: 'Поиск по подкатегориям инструмента.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="BaseTools-TableSubtype-Title"]' },
    content: {
      title: 'Подтип',
      description:
        'Детализация внутри типа (например: сверла, фрезы, напильники).'
    }
  },
  {
    attachTo: { element: '[data-tour-id="BaseTools-TableInstrument-Search"]' },
    content: {
      title: 'Поиск',
      description: 'Поиск инструмента по наименованию.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="BaseTools-TableInstrument-Title"]' },
    content: {
      title: 'Наименование',
      description:
        'Конкретная позиция справочника с указанием марки или типоразмера инструмента.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="BaseTools-CreateBtn"]' },
    content: {
      title: 'Создать',
      description: 'Добавление новой позиции в справочник.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="BaseTools-CreateCopyBtn"]' },
    content: {
      title: 'Создать копированием',
      description:
        'Создание новой позиции на основе выбранной (требуется выбор записи в таблице).'
    }
  },
  {
    attachTo: { element: '[data-tour-id="BaseTools-EditBtn"]' },
    content: {
      title: 'Редактировать',
      description:
        'Изменение параметров выбранной позиции (требуется выбор записи в таблице).'
    }
  },
  {
    attachTo: { element: '[data-tour-id="BaseTools-ArchiveBtn"]' },
    content: {
      title: 'Архив',
      description:
        'Перемещение выбранной позиции в архив (требуется выбор записи в таблице).'
    }
  }
];
