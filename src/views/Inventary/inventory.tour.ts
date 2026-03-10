import { TourStep } from '@/stores/onboarding';

export const inventoryTour: TourStep[] = [
  {
    attachTo: { element: '[data-tour-id="BaseInventary-Main"]' },
    content: {
      title: 'База техники и инвентаря',
      description:
        'Здесь ведется учет всей компьютерной техники, офисного оборудования и прочего инвентаря компании.'
    }
  },

  // --- Фильтры ---
  {
    attachTo: { element: '[data-tour-id="Filter-Attention"]' },
    content: {
      title: 'Фильтр по отметке',
      description:
        'Показывает только тот инвентарь, который требует внимания (помечен восклицательным знаком).'
    }
  },
  {
    attachTo: { element: '[data-tour-id="Filter-Date"]' },
    content: {
      title: 'Сортировка по дате',
      description: 'Упорядочивает список по дате добавления в базу.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="Filter-Own"]' },
    content: {
      title: 'Показать мои',
      description: 'Оставляет в списке только те позиции, которые вы добавили.'
    }
  },

  // --- Таблица Типов ---
  {
    attachTo: { element: '[data-tour-id="BaseInventary-TableType-Search"]' },
    content: {
      title: 'Поиск по типу',
      description: 'Быстрый поиск нужной категории инвентаря.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="BaseInventary-TableType-Title"]' },
    content: {
      title: 'Тип (Категория)',
      description:
        'Верхний уровень классификации. Например: Офисная техника, Мебель, Спецодежда.'
    }
  },

  // --- Таблица Подтипов ---
  {
    attachTo: { element: '[data-tour-id="BaseInventary-TableSubtype-Search"]' },
    content: {
      title: 'Поиск по подтипу',
      description: 'Поиск конкретной группы инвентаря.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="BaseInventary-TableSubtype-Title"]' },
    content: {
      title: 'Подтип',
      description: 'Уточняющая группа. Например: Мониторы, Столы, Перчатки.'
    }
  },

  // --- Таблица Инвентаря ---
  {
    attachTo: { element: '[data-tour-id="BaseInventary-TableEntity-Search"]' },
    content: {
      title: 'Поиск инвентаря',
      description:
        'Поиск конкретной позиции по названию или инвентарному номеру.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="BaseInventary-TableEntity-Title"]' },
    content: {
      title: 'Наименование',
      description:
        'Конкретная единица учета: модель, инвентарный номер и текущее местоположение.'
    }
  },

  // --- Кнопки действий ---
  {
    attachTo: { element: '[data-tour-id="BaseInventary-CreateBtn"]' },
    content: {
      title: 'Создать',
      description: 'Добавление новой единицы инвентаря в базу.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="BaseInventary-CreateCopyBtn"]' },
    content: {
      title: 'Создать копированием',
      description:
        'Быстрое создание похожей позиции на основе выбранной (удобно при добавлении партии одинаковой техники).'
    }
  },
  {
    attachTo: { element: '[data-tour-id="BaseInventary-EditBtn"]' },
    content: {
      title: 'Редактировать',
      description: 'Изменение данных выбранной единицы инвентаря.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="BaseInventary-ArchiveBtn"]' },
    content: {
      title: 'Архив',
      description: 'Списание инвентаря или перенос в архив.'
    }
  }
];
