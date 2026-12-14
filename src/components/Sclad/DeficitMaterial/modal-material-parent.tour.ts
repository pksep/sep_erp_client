import type { TourStep } from '@/stores/onboarding';

/**
 * @title Родитель материала
 * @type Modal
 */
export const modalMaterialParentTour: TourStep[] = [
  {
    attachTo: { element: '[data-tour-id="ModalMaterialParent-Title"]' },
    content: {
      title: 'Принадлежность материала',
      description:
        'Здесь видно, в какие изделия, сборочные единицы и детали входит выбранный материал и сколько его требуется на единицу.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ModalMaterialParent-ProductCount"]' },
    content: {
      title: 'Изделие',
      description: 'Количество изделий, в состав которых входит материал.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="ModalMaterialParent-Column-Izdelie-1"]'
    },
    content: {
      title: 'Изделие',
      description: 'Изделия, в спецификации которых указан выбранный материал.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ModalMaterialParent-Column-MaterialKolVoMaterialaNa1Ed-2"]'
    },
    content: {
      title: 'Материал',
      description:
        'Количество материала на одно изделие в указанной единице измерения.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="ModalMaterialParent-Column-Naimenovanie-3"]'
    },
    content: {
      title: 'Наименование',
      description: 'Наименование изделия, для которого предусмотрен материал.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="ModalMaterialParent-Column-Deficit-4"]'
    },
    content: {
      title: 'Дефицит',
      description:
        'Потребность в изделиях по заказам покупателей с учётом минимального остатка. Значение показано со знаком минус.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ModalMaterialParent-Column-DeficitPoZakazamPokupatelya-5"]'
    },
    content: {
      title: 'Дефицит по заказам покупателя',
      description:
        'Потребность в изделиях по заказам покупателей. Значение показано со знаком минус.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ModalMaterialParent-AssemblyCount"]' },
    content: {
      title: 'Сборка',
      description:
        'Количество сборочных единиц, в состав которых входит материал.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ModalMaterialParent-Column-SborochnayaEdinica-6"]'
    },
    content: {
      title: 'Сборочная единица',
      description:
        'Сборочные единицы, в спецификации которых указан выбранный материал.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="ModalMaterialParent-Column-Izdelie-7"]'
    },
    content: {
      title: 'Изделие',
      description:
        'Количество изделий, в которые входит сборочная единица. Наведите указатель на ячейку, чтобы увидеть их наименования.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ModalMaterialParent-Column-MaterialKolVoMaterialaNa1Ed-8"]'
    },
    content: {
      title: 'Материал',
      description:
        'Количество материала на одну сборочную единицу в указанной единице измерения.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="ModalMaterialParent-Column-Naimenovanie-9"]'
    },
    content: {
      title: 'Наименование',
      description:
        'Наименование сборочной единицы, для которой предусмотрен материал.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="ModalMaterialParent-Column-Deficit-10"]'
    },
    content: {
      title: 'Дефицит',
      description:
        'Потребность в сборочных единицах по заказам покупателей с учётом минимального остатка. Значение показано со знаком минус.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ModalMaterialParent-Column-DeficitPoZakazamPokupatelya-11"]'
    },
    content: {
      title: 'Дефицит по заказам покупателя',
      description:
        'Потребность в сборочных единицах по заказам покупателей. Значение показано со знаком минус.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ModalMaterialParent-PartCount"]' },
    content: {
      title: 'Деталь',
      description:
        'Количество деталей, в состав которых входит материал или для которых он используется как заготовка.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="ModalMaterialParent-Column-Detal-12"]'
    },
    content: {
      title: 'Деталь',
      description:
        'Детали, для изготовления которых предусмотрен выбранный материал.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="ModalMaterialParent-Column-Izdelie-13"]'
    },
    content: {
      title: 'Изделие',
      description:
        'Количество изделий, в которые входит деталь. Наведите указатель на ячейку, чтобы увидеть их наименования.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ModalMaterialParent-Column-MaterialKolVoMaterialaNa1Ed-14"]'
    },
    content: {
      title: 'Материал',
      description:
        'Количество материала на одну деталь в указанной единице измерения.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="ModalMaterialParent-Column-Naimenovanie-15"]'
    },
    content: {
      title: 'Наименование',
      description: 'Наименование детали, для которой предусмотрен материал.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="ModalMaterialParent-Column-Deficit-16"]'
    },
    content: {
      title: 'Дефицит',
      description:
        'Потребность в деталях по заказам покупателей с учётом минимального остатка. Значение показано со знаком минус.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ModalMaterialParent-Column-DeficitPoZakazamPokupatelya-17"]'
    },
    content: {
      title: 'Дефицит по заказам покупателя',
      description:
        'Потребность в деталях по заказам покупателей. Значение показано со знаком минус.'
    }
  }
];
