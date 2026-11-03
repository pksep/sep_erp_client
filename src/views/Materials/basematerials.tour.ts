import { TourStep } from '@/stores/onboarding';

export const baseMaterialsTour: TourStep[] = [
  {
    attachTo: { element: '[data-tour-id="BaseMaterials-Main"]' },
    content: {
      title: 'База материалов',
      description:
        'Раздел для ведения базы материалов, покупных изделий и расходных позиций.'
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
      description:
        'Сортировка списка по дате добавления материалов в справочник.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="Filter-Own"]' },
    content: {
      title: 'Мои материалы',
      description:
        'Отображает только те позиции, которые были добавлены текущим пользователем.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="BaseMaterials-InstanceSwitch"]' },
    content: {
      title: 'Категория',
      description:
        'Переключение между основными материалами, покупными изделиями и расходными материалами.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="BaseMaterials-TableType-Search"]' },
    content: {
      title: 'Поиск по типу',
      description: 'Поиск по категориям материалов.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="BaseMaterials-TableType-Title"]' },
    content: {
      title: 'Тип',
      description:
        'Основная категория классификации материалов (например: металлы, пластики, метизы).'
    }
  },
  {
    attachTo: { element: '[data-tour-id="BaseMaterials-TableSubtype-Search"]' },
    content: {
      title: 'Поиск по подтипу',
      description: 'Поиск по подкатегориям материалов.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="BaseMaterials-TableSubtype-Title"]' },
    content: {
      title: 'Подтип',
      description: 'Детализация внутри типа (например: лист, пруток, труба).'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="BaseMaterials-TableMaterial-Search"]'
    },
    content: {
      title: 'Поиск',
      description:
        'Поиск материала по названию или алиасу. Если найдено совпадение по алиасу, список алиасов материала отображается под его наименованием.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="BaseMaterials-TableMaterial-Title"]' },
    content: {
      title: 'Наименование',
      description: 'Материал с указанием марки, типоразмера и алиаса.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="BaseMaterials-CreateBtn"]' },
    content: {
      title: 'Создать',
      description: 'Добавление новой позиции в базу.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="BaseMaterials-CreateCopyBtn"]' },
    content: {
      title: 'Создать копированием',
      description:
        'Создание новой позиции на основе выбранной с копированием параметров.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="BaseMaterials-EditBtn"]' },
    content: {
      title: 'Редактировать',
      description:
        'Изменение параметров выбранной позиции (требуется выбор строки в таблице).'
    }
  },
  {
    attachTo: { element: '[data-tour-id="BaseMaterials-ArchiveBtn"]' },
    content: {
      title: 'Архив',
      description:
        'Перемещение выбранной позиции в архив (требуется выбор строки в таблице).'
    }
  }
];
