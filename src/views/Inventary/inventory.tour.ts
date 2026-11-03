import { TourStep } from '@/stores/onboarding';

export const inventoryTour: TourStep[] = [
  {
    attachTo: { element: '[data-tour-id="BaseInventary-Main"]' },
    content: {
      title: 'База техники и инвентаря',
      description:
        'Раздел для учета компьютерной техники, офисного оборудования и прочего инвентаря предприятия.'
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
      description: 'Сортировка списка по дате создания записей.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="Filter-Own"]' },
    content: {
      title: 'Мои позиции',
      description:
        'Отображает только те позиции, которые были добавлены текущим пользователем.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="BaseInventary-TableType-Search"]' },
    content: {
      title: 'Поиск по типу',
      description: 'Поиск по категориям оборудования и инвентаря.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="BaseInventary-TableType-Title"]' },
    content: {
      title: 'Тип',
      description:
        'Верхний уровень классификации (например: офисная техника, мебель, спецодежда).'
    }
  },
  {
    attachTo: { element: '[data-tour-id="BaseInventary-TableSubtype-Search"]' },
    content: {
      title: 'Поиск по подтипу',
      description: 'Поиск по подкатегориям.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="BaseInventary-TableSubtype-Title"]' },
    content: {
      title: 'Подтип',
      description:
        'Детализация внутри типа (например: мониторы, столы, перчатки).'
    }
  },
  {
    attachTo: { element: '[data-tour-id="BaseInventary-TableEntity-Search"]' },
    content: {
      title: 'Поиск',
      description: 'Поиск по наименованию оборудования или инвентаря.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="BaseInventary-TableEntity-Title"]' },
    content: {
      title: 'Наименование',
      description:
        'Конкретная единица учета с указанием модели, инвентарного номера и местоположения.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="BaseInventary-CreateBtn"]' },
    content: {
      title: 'Создать',
      description: 'Добавление новой единицы оборудования или инвентаря.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="BaseInventary-CreateCopyBtn"]' },
    content: {
      title: 'Создать копированием',
      description:
        'Создание новой записи на основе выбранной (требуется выбор позиции в таблице).'
    }
  },
  {
    attachTo: { element: '[data-tour-id="BaseInventary-EditBtn"]' },
    content: {
      title: 'Редактировать',
      description:
        'Изменение параметров выбранной позиции (требуется выбор позиции в таблице).'
    }
  },
  {
    attachTo: { element: '[data-tour-id="BaseInventary-ArchiveBtn"]' },
    content: {
      title: 'Архив',
      description:
        'Перемещение выбранной позиции в архив (требуется выбор позиции в таблице).'
    }
  }
];
