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
        'В карточке можно выбрать позиции из базы для связи с компанией или для фильтра по связанным позициям.'
    }
  },
  {
    attachTo: {
      element: `${modalSelector} [data-tour-id="MaterialTableList-Filter-Filtr1-1"] [data-tour-id="Filter-Attention"]`
    },
    content: {
      title: 'Фильтровать по отметке',
      description: 'Фильтрует по отмеченным материалам.'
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
      description:
        'По нажатию на наименование позиция выделяется для добавления в список.'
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
      description:
        'По нажатию на наименование позиция выделяется для добавления в список.'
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
      description: 'Фильтрует по отмеченным инструментам и оснастке.'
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
      description: 'Фильтрует по категории инструментов и оснастки.'
    }
  },
  {
    attachTo: {
      element: `${modalSelector} [data-tour-id="BaseTools-TableType-Title"]`
    },
    content: {
      title: 'Тип',
      description: 'Фильтрует по типу инструментов и оснастки.'
    }
  },
  {
    attachTo: {
      element: `${modalSelector} [data-tour-id="BaseTools-TableType-Search"]`
    },
    content: {
      title: 'Поиск типа',
      description: 'Поиск по наименованию типа инструментов и оснастки.'
    }
  },
  {
    attachTo: {
      element: `${modalSelector} [data-tour-id="BaseTools-TableSubtype-Title"]`
    },
    content: {
      title: 'Подтип',
      description: 'Фильтрует по подтипу инструментов и оснастки.'
    }
  },
  {
    attachTo: {
      element: `${modalSelector} [data-tour-id="BaseTools-TableSubtype-Search"]`
    },
    content: {
      title: 'Поиск подтипа',
      description: 'Поиск по наименованию подтипа инструментов и оснастки.'
    }
  },
  {
    attachTo: {
      element: `${modalSelector} [data-tour-id="BaseTools-TableInstrument-Title"]`
    },
    content: {
      title: 'Наименование',
      description:
        'По нажатию на наименование позиция выделяется для добавления в список.'
    }
  },
  {
    attachTo: {
      element: `${modalSelector} [data-tour-id="BaseTools-TableInstrument-Search"]`
    },
    content: {
      title: 'Поиск позиции',
      description: 'Поиск по наименованию инструмента или оснастки.'
    }
  },
  {
    attachTo: {
      element: `${modalSelector} [data-tour-id="TableInventaryList-Filter-Filtr1-1"] [data-tour-id="Filter-Attention"]`
    },
    content: {
      title: 'Фильтровать по отметке',
      description: 'Фильтрует по отмеченным единицам техники и инвентаря.'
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
      description: 'Фильтрует по типу техники и инвентаря.'
    }
  },
  {
    attachTo: {
      element: `${modalSelector} [data-tour-id="BaseInventary-TableType-Search"]`
    },
    content: {
      title: 'Поиск типа',
      description: 'Поиск по наименованию типа техники и инвентаря.'
    }
  },
  {
    attachTo: {
      element: `${modalSelector} [data-tour-id="BaseInventary-TableSubtype-Title"]`
    },
    content: {
      title: 'Подтип',
      description: 'Фильтрует по подтипу техники и инвентаря.'
    }
  },
  {
    attachTo: {
      element: `${modalSelector} [data-tour-id="BaseInventary-TableSubtype-Search"]`
    },
    content: {
      title: 'Поиск подтипа',
      description: 'Поиск по наименованию подтипа техники и инвентаря.'
    }
  },
  {
    attachTo: {
      element: `${modalSelector} [data-tour-id="BaseInventary-TableEntity-Title"]`
    },
    content: {
      title: 'Наименование',
      description:
        'По нажатию на наименование позиция выделяется для добавления в список.'
    }
  },
  {
    attachTo: {
      element: `${modalSelector} [data-tour-id="BaseInventary-TableEntity-Search"]`
    },
    content: {
      title: 'Поиск позиции',
      description: 'Поиск по наименованию техники или инвентаря.'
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
        'Подтверждает выбор позиций для карточки компании или фильтра.'
    }
  }
];
