import type { TourStep } from '@/stores/onboarding';

/**
 * @title Родитель материала
 * @type Modal
 */
export const modalMaterialParentTour: TourStep[] = [
  {
    attachTo: { element: '[data-tour-id="ModalMaterialParent-Main"]' },
    content: {
      title: 'Родитель материала',
      description: 'Основные элементы модального окна «Родитель материала».'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="ModalMaterialParent-Column-Izdelie-1"]'
    },
    content: {
      title: 'Изделие',
      description: 'Изделие для текущей записи.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ModalMaterialParent-Column-MaterialKolVoMaterialaNa1Ed-2"]'
    },
    content: {
      title: 'Материал Кол-во материала на 1 ед.',
      description: 'Материал Кол-во материала на 1 ед. для текущей записи.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="ModalMaterialParent-Column-Naimenovanie-3"]'
    },
    content: {
      title: 'Наименование',
      description: 'Наименование детали'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="ModalMaterialParent-Column-Deficit-4"]'
    },
    content: {
      title: 'Дефицит',
      description: '`"Кол-во" - "Минимальный остаток" + "Потребность по ЗО"`'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ModalMaterialParent-Column-DeficitPoZakazamPokupatelya-5"]'
    },
    content: {
      title: 'Дефицит по заказам покупателя',
      description: 'Дефицит по заказам покупателя для текущей записи.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ModalMaterialParent-Column-SborochnayaEdinica-6"]'
    },
    content: {
      title: 'Сборочная единица',
      description: 'Сборочная единица для текущей записи.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="ModalMaterialParent-Column-Izdelie-7"]'
    },
    content: {
      title: 'Изделие',
      description: 'Изделие для текущей записи.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ModalMaterialParent-Column-MaterialKolVoMaterialaNa1Ed-8"]'
    },
    content: {
      title: 'Материал Кол-во материала на 1 ед.',
      description: 'Материал Кол-во материала на 1 ед. для текущей записи.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="ModalMaterialParent-Column-Naimenovanie-9"]'
    },
    content: {
      title: 'Наименование',
      description: 'Наименование детали'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="ModalMaterialParent-Column-Deficit-10"]'
    },
    content: {
      title: 'Дефицит',
      description: '`"Кол-во" - "Минимальный остаток" + "Потребность по ЗО"`'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ModalMaterialParent-Column-DeficitPoZakazamPokupatelya-11"]'
    },
    content: {
      title: 'Дефицит по заказам покупателя',
      description: 'Дефицит по заказам покупателя для текущей записи.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="ModalMaterialParent-Column-Detal-12"]'
    },
    content: {
      title: 'Деталь',
      description: 'Деталь для текущей записи.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="ModalMaterialParent-Column-Izdelie-13"]'
    },
    content: {
      title: 'Изделие',
      description: 'Изделие для текущей записи.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ModalMaterialParent-Column-MaterialKolVoMaterialaNa1Ed-14"]'
    },
    content: {
      title: 'Материал Кол-во материала на 1 ед.',
      description: 'Материал Кол-во материала на 1 ед. для текущей записи.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="ModalMaterialParent-Column-Naimenovanie-15"]'
    },
    content: {
      title: 'Наименование',
      description: 'Наименование для текущей записи.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="ModalMaterialParent-Column-Deficit-16"]'
    },
    content: {
      title: 'Дефицит',
      description: 'Дефицит для текущей записи.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ModalMaterialParent-Column-DeficitPoZakazamPokupatelya-17"]'
    },
    content: {
      title: 'Дефицит по заказам покупателя',
      description: 'Дефицит по заказам покупателя для текущей записи.'
    }
  }
];
