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

  // --- Таблица Типов ---
  {
    attachTo: { element: '[data-tour-id="BaseEquipment-TableType-Search"]' },
    content: {
      title: 'Поиск по типу',
      description: 'Быстрый поиск нужной категории оборудования.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="BaseEquipment-TableType-Title"]' },
    content: {
      title: 'Тип (Категория)',
      description:
        'Верхнеуровневая классификация оборудования. Например: Станки с ЧПУ, Ручной инструмент, Транспорт.'
    }
  },

  // --- Таблица Подтипов ---
  {
    attachTo: { element: '[data-tour-id="BaseEquipment-TableSubtype-Search"]' },
    content: {
      title: 'Поиск по подтипу',
      description: 'Поиск конкретной группы оборудования.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="BaseEquipment-TableSubtype-Title"]' },
    content: {
      title: 'Подтип',
      description:
        'Уточняющая группа внутри типа. Например: Токарные станки, Фрезерные станки.'
    }
  },

  // --- Таблица Оборудования ---
  {
    attachTo: { element: '[data-tour-id="BaseEquipment-TableEntity-Search"]' },
    content: {
      title: 'Поиск оборудования',
      description: 'Поиск конкретного станка или инструмента по названию.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="BaseEquipment-TableEntity-Title"]' },
    content: {
      title: 'Наименование (Марка/Типоразмер)',
      description:
        'Конкретная единица оборудования с указанием модели, инвентарного номера и характеристик.'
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
