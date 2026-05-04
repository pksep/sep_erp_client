import { TourStep } from '@/stores/onboarding';

export const baseEquipmentTour: TourStep[] = [
  {
    attachTo: { element: '[data-tour-id="BaseEquipment-Main"]' },
    content: {
      title: 'База Оборудования',
      description:
        'В этом разделе вы можете управлять парком оборудования предприятия.'
    }
  },

  // --- Фильтры ---
  {
    attachTo: { element: '[data-tour-id="BaseEquipment-Filter-Attention"]' },
    content: {
      title: 'Фильтр по отметке',
      description:
        'Показывает в таблицах позиции с отметкой внимания. Используйте фильтр, чтобы быстрее находить оборудование, требующее отдельного контроля.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="BaseEquipment-Filter-Date"]' },
    content: {
      title: 'Сортировка по дате создания',
      description:
        'Меняет порядок отображения оборудования по дате создания. Помогает быстро вывести новые или более ранние записи.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="BaseEquipment-Filter-Own"]' },
    content: {
      title: 'Показать мои',
      description:
        'Оставляет в выдаче только оборудование, связанное с вами. Удобно для работы с персональной выборкой.'
    }
  },

  // --- Таблица Типов ---
  {
    attachTo: { element: '[data-tour-id="BaseEquipment-TableType-Title"]' },
    content: {
      title: 'Тип (Категория)',
      description: 'Верхнеуровневая классификация оборудования.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="BaseEquipment-TableType-Search"]' },
    content: {
      title: 'Поиск по типу',
      description: 'Быстрый поиск нужной категории оборудования.'
    }
  },

  // --- Таблица Подтипов ---
  {
    attachTo: { element: '[data-tour-id="BaseEquipment-TableSubtype-Title"]' },
    content: {
      title: 'Подтип',
      description: 'Уточняющая группа внутри типа.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="BaseEquipment-TableSubtype-Search"]' },
    content: {
      title: 'Поиск по подтипу',
      description: 'Поиск конкретной группы оборудования.'
    }
  },

  // --- Таблица Оборудования ---
  {
    attachTo: { element: '[data-tour-id="BaseEquipment-TableEntity-Title"]' },
    content: {
      title: 'Наименование (Марка/Типоразмер)',
      description:
        'Конкретная единица оборудования с указанием модели, инвентарного номера и характеристик.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="BaseEquipment-TableEntity-Search"]' },
    content: {
      title: 'Поиск оборудования',
      description: 'Поиск конкретного станка или инструмента по названию.'
    }
  },

  // --- Кнопки действий ---
  {
    attachTo: { element: '[data-tour-id="BaseEquipment-CreateBtn"]' },
    content: {
      title: 'Создать',
      description: 'Добавление новой единицы оборудования в базу.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="BaseEquipment-CreateCopyBtn"]' },
    content: {
      title: 'Создать копированием',
      description:
        'Создание новой позиции на основе параметров выбранного оборудования.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="BaseEquipment-EditBtn"]' },
    content: {
      title: 'Редактировать',
      description: 'Изменение параметров выбранного оборудования.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="BaseEquipment-ArchiveBtn"]' },
    content: {
      title: 'Архив',
      description:
        'Списание или вывод оборудования из эксплуатации (перенос в архив).'
    }
  }
];
