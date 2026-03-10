import { TourStep } from '@/stores/onboarding';

export const baseMaterialsTour: TourStep[] = [
  {
    attachTo: { element: '[data-tour-id="BaseMaterials-Main"]' },
    content: {
      title: 'База материалов',
      description:
        'Здесь хранится полный справочник материалов, покупных изделий и расходников, используемых на производстве.'
    }
  },

  // --- Фильтры ---
  {
    attachTo: { element: '[data-tour-id="Filter-Attention"]' },
    content: {
      title: 'Фильтр по отметке',
      description:
        'Показывает только те материалы, на которые стоит обратить внимание (помечены восклицательным знаком).'
    }
  },
  {
    attachTo: { element: '[data-tour-id="Filter-Date"]' },
    content: {
      title: 'Сортировка по дате',
      description:
        'Упорядочивает список материалов по дате их добавления в базу.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="Filter-Own"]' },
    content: {
      title: 'Показать мои',
      description: 'Оставляет в списке только те материалы, которые создали вы.'
    }
  },

  // --- Переключатель (Switch) ---
  {
    attachTo: { element: '[data-tour-id="BaseMaterials-InstanceSwitch"]' },
    content: {
      title: 'Категория материала',
      description:
        'Переключайтесь между основными материалами для деталей, покупными изделиями и расходными материалами.'
    }
  },

  // --- Таблица Типов ---
  {
    attachTo: { element: '[data-tour-id="BaseMaterials-TableType-Search"]' },
    content: {
      title: 'Поиск по типу',
      description: 'Быстрый поиск нужной категории материалов.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="BaseMaterials-TableType-Title"]' },
    content: {
      title: 'Тип (Категория)',
      description:
        'Крупная категория классификации. Например: Металлы, Пластики, Метизы.'
    }
  },

  // --- Таблица Подтипов ---
  {
    attachTo: { element: '[data-tour-id="BaseMaterials-TableSubtype-Search"]' },
    content: {
      title: 'Поиск по подтипу',
      description: 'Поиск конкретной группы материалов.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="BaseMaterials-TableSubtype-Title"]' },
    content: {
      title: 'Подтип',
      description:
        'Более детальная группа внутри типа. Например: Листовой металл, Пруток, Труба.'
    }
  },

  // --- Таблица Материалов ---
  {
    attachTo: {
      element: '[data-tour-id="BaseMaterials-TableMaterial-Search"]'
    },
    content: {
      title: 'Поиск материала',
      description:
        'Поиск конкретной позиции по названию, марке или характеристикам.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="BaseMaterials-TableMaterial-Title"]' },
    content: {
      title: 'Наименование (Марка / типоразмер)',
      description:
        'Конечная позиция справочника: конкретный материал с указанием марки, размеров и ГОСТа.'
    }
  },

  // --- Кнопки действий ---
  {
    attachTo: { element: '[data-tour-id="BaseMaterials-CreateBtn"]' },
    content: {
      title: 'Создать',
      description: 'Добавление нового материала в справочник.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="BaseMaterials-CreateCopyBtn"]' },
    content: {
      title: 'Создать копированием',
      description:
        'Создание нового материала на основе выбранного (копирует все параметры, кроме уникальных).'
    }
  },
  {
    attachTo: { element: '[data-tour-id="BaseMaterials-EditBtn"]' },
    content: {
      title: 'Редактировать',
      description: 'Изменение параметров выбранного материала.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="BaseMaterials-ArchiveBtn"]' },
    content: {
      title: 'Архив',
      description: 'Перемещение неиспользуемого материала в архив.'
    }
  }
];
