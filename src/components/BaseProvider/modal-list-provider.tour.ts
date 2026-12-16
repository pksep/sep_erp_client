import type { TourStep } from '@/stores/onboarding';

const modalSelector = '[data-tour-id="ModalListProvider-Main"]';

/**
 * @title Список поставщиков
 * @type Modal
 */
export const modalListProviderTour: TourStep[] = [
  {
    attachTo: { element: modalSelector },
    content: {
      title: 'Добавить поставщика',
      description:
        'В окне выбираются поставщики из базы. Верхняя таблица содержит поставщиков, нижняя показывает компании, подготовленные к добавлению.'
    }
  },
  {
    attachTo: {
      element: `${modalSelector} [data-tour-id="ModalListProvider-Available"]`
    },
    content: {
      title: 'База поставщиков',
      description:
        'В таблице показаны наименования и ИНН поставщиков. Строка или её флажок отмечают поставщика.'
    }
  },
  {
    attachTo: {
      element: `${modalSelector} [data-tour-id="SelectProviderTable-Filter-PoiskPoInnINaimenovaniyu-1"]`
    },
    content: {
      title: 'Поиск по ИНН и наименованию',
      description: 'Поиск по ИНН и наименованию поставщика.'
    }
  },
  {
    attachTo: {
      element: `${modalSelector} [data-tour-id="SelectProviderTable-SelectAll"]`
    },
    content: {
      title: 'Выбор поставщиков',
      description:
        'Флажок в заголовке отмечает все строки в таблице. Отдельная строка выбирается по нажатию на неё или на её флажок.'
    }
  },
  {
    attachTo: {
      element: `${modalSelector} [data-tour-id="SelectProviderTable-Column-Inn-2"]`
    },
    content: {
      title: 'ИНН',
      description: 'Идентификационный номер налогоплательщика.'
    }
  },
  {
    attachTo: {
      element: `${modalSelector} [data-tour-id="SelectProviderTable-Column-NaimenovaniePostavschika-3"]`
    },
    content: {
      title: 'Наименование поставщика',
      description: 'Название поставщика.'
    }
  },
  {
    attachTo: {
      element: `${modalSelector} [data-tour-id="SelectProviderTable-Button-Dobavit-1"]`
    },
    content: {
      title: 'Добавить в выбранное',
      description:
        'Переносит отмеченных поставщиков в список выбранных под таблицей.'
    }
  },
  {
    attachTo: {
      element: `${modalSelector} [data-tour-id="ModalListProvider-Selected"]`
    },
    content: {
      title: 'Выбранные поставщики',
      description: 'Поставщики, подготовленные к добавлению.'
    }
  },
  {
    attachTo: {
      element: `${modalSelector} [data-tour-id="ModalListProvider-Column-Element-1"]`
    },
    content: {
      title: '№',
      description: 'Порядковый номер строки в таблице.'
    }
  },
  {
    attachTo: {
      element: `${modalSelector} [data-tour-id="ModalListProvider-Column-Inn-2"]`
    },
    content: {
      title: 'ИНН выбранного поставщика',
      description: 'ИНН поставщика, включённого в список выбранных.'
    }
  },
  {
    attachTo: {
      element: `${modalSelector} [data-tour-id="ModalListProvider-Column-Vybrannoe-3"]`
    },
    content: {
      title: 'Выбранное',
      description: 'Название поставщика, включённого в список выбранных.'
    }
  },
  {
    attachTo: {
      element: `${modalSelector} [data-tour-id="ModalListProvider-Remove"]`
    },
    content: {
      title: 'Убрать из выбранного',
      description: 'Убирает поставщика из списка выбранных.'
    }
  },
  {
    attachTo: {
      element: `${modalSelector} [data-tour-id="ModalListProvider-Button-Otmenit-1"]`
    },
    content: {
      title: 'Отменить',
      description: 'Закрывает окно без применения выбора.'
    }
  },
  {
    attachTo: {
      element: `${modalSelector} [data-tour-id="ModalListProvider-Button-Dobavit-2"]`
    },
    content: {
      title: 'Добавить',
      description:
        'Подтверждает выбор и возвращает поставщиков в исходную форму.'
    }
  }
];
