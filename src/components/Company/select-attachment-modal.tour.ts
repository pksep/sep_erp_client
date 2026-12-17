import type { TourStep } from '@/stores/onboarding';

const modalSelector = '[data-tour-id="SelectAttachmentModal-Main"]';
export const selectedAttachmentNameTourTarget = `${modalSelector} [data-tour-id="SelectAttachmentModal-Column-Stolbec1-1"]`;

/**
 * @title Выбор вложения/связи компании
 * @type Modal
 */
export const selectAttachmentModalTour: TourStep[] = [
  {
    attachTo: { element: modalSelector },
    content: {
      title: 'Выбор поставляемых позиций',
      description:
        'В таблицах показаны позиции по категориям и позиции, подготовленные к добавлению.'
    }
  },
  {
    attachTo: {
      element: `${modalSelector} [data-tour-id="MaterialTableList-Filter-Filtr1-1"] [data-tour-id="Filter-Attention"]`
    },
    content: {
      title: 'Фильтровать по отметке',
      description:
        'Фильтрует по флажку «Выделить в поиске». В списке остаются только отмеченные материалы.'
    }
  },
  {
    attachTo: {
      element: `${modalSelector} [data-tour-id="MaterialTableList-Filter-Filtr1-1"] [data-tour-id="Filter-Date"]`
    },
    content: {
      title: 'Сортировать по дате создания',
      description: 'Сортирует список по дате создания карточек.'
    }
  },
  {
    attachTo: {
      element: `${modalSelector} [data-tour-id="BaseMaterials-InstanceSwitch"]`
    },
    content: {
      title: 'Категория',
      description: 'Фильтрует по категории материалов.'
    }
  },
  {
    attachTo: {
      element: `${modalSelector} [data-tour-id="BaseMaterials-TableType-Title"]`
    },
    content: {
      title: 'Тип',
      description: 'Фильтрует по типу материалов.'
    }
  },
  {
    attachTo: {
      element: `${modalSelector} [data-tour-id="BaseMaterials-TableType-Search"]`
    },
    content: {
      title: 'Поиск типа',
      description: 'Поиск по наименованию типа материалов.'
    }
  },
  {
    attachTo: {
      element: `${modalSelector} [data-tour-id="BaseMaterials-TableSubtype-Title"]`
    },
    content: {
      title: 'Подтип',
      description: 'Фильтрует по подтипу материалов.'
    }
  },
  {
    attachTo: {
      element: `${modalSelector} [data-tour-id="BaseMaterials-TableSubtype-Search"]`
    },
    content: {
      title: 'Поиск подтипа',
      description: 'Поиск по наименованию подтипа материалов.'
    }
  },
  {
    attachTo: {
      element: `${modalSelector} [data-tour-id="BaseMaterials-TableMaterial-Title"]`
    },
    content: {
      title: 'Наименование',
      description: '«Выбрать» подтверждает выделенную в таблице позицию.'
    }
  },
  {
    attachTo: {
      element: `${modalSelector} [data-tour-id="BaseMaterials-TableMaterial-Search"]`
    },
    content: {
      title: 'Поиск позиции',
      description: 'Поиск по наименованию материалов.'
    }
  },
  {
    attachTo: {
      element: `${modalSelector} [data-tour-id="BaseEquipment-TableType-Title"]`
    },
    content: {
      title: 'Тип',
      description: 'Фильтрует по типу оборудования.'
    }
  },
  {
    attachTo: {
      element: `${modalSelector} [data-tour-id="BaseEquipment-TableType-Search"]`
    },
    content: {
      title: 'Поиск типа',
      description: 'Поиск по наименованию типа оборудования.'
    }
  },
  {
    attachTo: {
      element: `${modalSelector} [data-tour-id="BaseEquipment-TableSubtype-Title"]`
    },
    content: {
      title: 'Подтип',
      description: 'Фильтрует по подтипу оборудования.'
    }
  },
  {
    attachTo: {
      element: `${modalSelector} [data-tour-id="BaseEquipment-TableSubtype-Search"]`
    },
    content: {
      title: 'Поиск подтипа',
      description: 'Поиск по наименованию подтипа оборудования.'
    }
  },
  {
    attachTo: {
      element: `${modalSelector} [data-tour-id="BaseEquipment-TableEntity-Title"]`
    },
    content: {
      title: 'Наименование',
      description: '«Выбрать» подтверждает выделенную в таблице позицию.'
    }
  },
  {
    attachTo: {
      element: `${modalSelector} [data-tour-id="BaseEquipment-TableEntity-Search"]`
    },
    content: {
      title: 'Поиск позиции',
      description: 'Поиск по наименованию оборудования.'
    }
  },
  {
    attachTo: {
      element: `${modalSelector} [data-tour-id="TableInstrumentList-Filter-Filtr1-1"] [data-tour-id="Filter-Attention"]`
    },
    content: {
      title: 'Фильтровать по отметке',
      description:
        'Фильтрует по флажку «Выделить в поиске». В списке остаются только отмеченные инструменты и оснастка.'
    }
  },
  {
    attachTo: {
      element: `${modalSelector} [data-tour-id="TableInstrumentList-Filter-Filtr1-1"] [data-tour-id="Filter-Date"]`
    },
    content: {
      title: 'Сортировать по дате создания',
      description: 'Сортирует список по дате создания карточек.'
    }
  },
  {
    attachTo: {
      element: `${modalSelector} [data-tour-id="BaseTools-InstanceSwitch"]`
    },
    content: {
      title: 'Категория',
      description: 'Фильтрует по категории сущности.'
    }
  },
  {
    attachTo: {
      element: `${modalSelector} [data-tour-id="BaseTools-TableType-Title"]`
    },
    content: {
      title: 'Тип',
      description: 'Фильтрует по типу сущности.'
    }
  },
  {
    attachTo: {
      element: `${modalSelector} [data-tour-id="BaseTools-TableType-Search"]`
    },
    content: {
      title: 'Поиск типа',
      description: 'Поиск по наименованию типа сущности.'
    }
  },
  {
    attachTo: {
      element: `${modalSelector} [data-tour-id="BaseTools-TableSubtype-Title"]`
    },
    content: {
      title: 'Подтип',
      description: 'Фильтрует по подтипу сущности.'
    }
  },
  {
    attachTo: {
      element: `${modalSelector} [data-tour-id="BaseTools-TableSubtype-Search"]`
    },
    content: {
      title: 'Поиск подтипа',
      description: 'Поиск по наименованию подтипа сущности.'
    }
  },
  {
    attachTo: {
      element: `${modalSelector} [data-tour-id="BaseTools-TableInstrument-Title"]`
    },
    content: {
      title: 'Наименование',
      description: '«Выбрать» подтверждает выделенную в таблице позицию.'
    }
  },
  {
    attachTo: {
      element: `${modalSelector} [data-tour-id="BaseTools-TableInstrument-Search"]`
    },
    content: {
      title: 'Поиск позиции',
      description: 'Поиск по наименованию сущности.'
    }
  },
  {
    attachTo: {
      element: `${modalSelector} [data-tour-id="TableInventaryList-Filter-Filtr1-1"] [data-tour-id="Filter-Attention"]`
    },
    content: {
      title: 'Фильтровать по отметке',
      description:
        'Фильтрует по флажку «Выделить в поиске». В списке остаются только отмеченные техника и инвентарь.'
    }
  },
  {
    attachTo: {
      element: `${modalSelector} [data-tour-id="TableInventaryList-Filter-Filtr1-1"] [data-tour-id="Filter-Date"]`
    },
    content: {
      title: 'Сортировать по дате создания',
      description: 'Сортирует список по дате создания карточек.'
    }
  },
  {
    attachTo: {
      element: `${modalSelector} [data-tour-id="BaseInventary-TableType-Title"]`
    },
    content: {
      title: 'Тип',
      description: 'Фильтрует по типу сущности.'
    }
  },
  {
    attachTo: {
      element: `${modalSelector} [data-tour-id="BaseInventary-TableType-Search"]`
    },
    content: {
      title: 'Поиск типа',
      description: 'Поиск по наименованию типа сущности.'
    }
  },
  {
    attachTo: {
      element: `${modalSelector} [data-tour-id="BaseInventary-TableSubtype-Title"]`
    },
    content: {
      title: 'Подтип',
      description: 'Фильтрует по подтипу сущности.'
    }
  },
  {
    attachTo: {
      element: `${modalSelector} [data-tour-id="BaseInventary-TableSubtype-Search"]`
    },
    content: {
      title: 'Поиск подтипа',
      description: 'Поиск по наименованию подтипа сущности.'
    }
  },
  {
    attachTo: {
      element: `${modalSelector} [data-tour-id="BaseInventary-TableEntity-Title"]`
    },
    content: {
      title: 'Наименование',
      description: '«Выбрать» подтверждает выделенную в таблице позицию.'
    }
  },
  {
    attachTo: {
      element: `${modalSelector} [data-tour-id="BaseInventary-TableEntity-Search"]`
    },
    content: {
      title: 'Поиск позиции',
      description: 'Поиск по наименованию сущности.'
    }
  },
  {
    attachTo: {
      element: `${modalSelector} [data-tour-id="SelectAttachmentModal-Button-Vybrat-1"]`
    },
    content: {
      title: 'Выбрать',
      description: 'Переносит выделенную позицию в список выбранных.'
    }
  },
  {
    attachTo: {
      element: `${modalSelector} [data-tour-id="SelectAttachmentModal-Selected"]`
    },
    content: {
      title: 'Выбранные позиции',
      description:
        'В нижней таблице перечислены позиции, которые будут переданы в исходную форму.'
    }
  },
  {
    attachTo: { element: selectedAttachmentNameTourTarget },
    content: {
      title: 'Наименование выбранной позиции',
      description: 'Наименование позиции, подготовленной к добавлению.'
    }
  },
  {
    attachTo: {
      element: `${modalSelector} [data-tour-id="SelectAttachmentModal-Remove"]`
    },
    content: {
      title: 'Убрать из выбранного',
      description: 'Убирает позицию из списка выбранных.'
    }
  },
  {
    attachTo: {
      element: `${modalSelector} [data-tour-id="SelectAttachmentModal-Button-Otmenit-2"]`
    },
    content: {
      title: 'Отменить',
      description: 'Закрывает окно без применения выбора.'
    }
  },
  {
    attachTo: {
      element: `${modalSelector} [data-tour-id="SelectAttachmentModal-Button-Dobavit-3"]`
    },
    content: {
      title: 'Добавить',
      description:
        'Подтверждает список выбранных позиций и возвращает его в форму компании или фильтр.'
    }
  }
];
