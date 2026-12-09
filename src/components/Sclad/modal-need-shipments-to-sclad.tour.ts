import type { TourStep } from '@/stores/onboarding';

/**
 * @title Принадлежность
 * @type Modal
 */
export const modalNeedShipmentsToScladTour: TourStep[] = [
  {
    attachTo: {
      element: '[data-tour-id="ModalNeedShipmentsToSclad-Main"]'
    },
    content: {
      title: 'Принадлежность',
      description:
        'Показывает, в какие сущности входит выбранная позиция и сколько её требуется по заказам склада.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="ModalNeedShipmentsToSclad-Name"]'
    },
    content: {
      title: 'Выбранная позиция',
      description:
        'Название позиции, для которой показана принадлежность. Нажмите значок рядом с названием, чтобы скопировать его.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="ModalNeedShipmentsToSclad-Designation"]'
    },
    content: {
      title: 'Обозначение выбранной позиции',
      description:
        'Обозначение позиции, для которой открыто окно. Нажмите значок рядом с обозначением, чтобы скопировать его.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ModalNeedShipmentsToSclad-Main"] [data-tour-id="ModalNeedShipmentsToSclad-Column-Element-1"]'
    },
    content: {
      title: '№',
      description: 'Порядковый номер сущности.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ModalNeedShipmentsToSclad-Main"] [data-tour-id="ModalNeedShipmentsToSclad-Column-Stolbec2-2"]'
    },
    content: {
      title: 'Меню действий',
      description: 'В меню по троеточию доступны: «Список заказов».'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ModalNeedShipmentsToSclad-Main"] [data-tour-id="ModalNeedShipmentsToSclad-Column-Tip-3"]'
    },
    content: {
      title: 'Тип',
      description: 'Тип сущности, в которую входит выбранная позиция.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ModalNeedShipmentsToSclad-Main"] [data-tour-id="ModalNeedShipmentsToSclad-Column-Oboznachenie-4"]'
    },
    content: {
      title: 'Обозначение',
      description:
        'Обозначение сущности, в которую входит выбранная позиция. Нажмите обозначение, чтобы открыть её карточку.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ModalNeedShipmentsToSclad-Main"] [data-tour-id="ModalNeedShipmentsToSclad-Column-Naimenovanie-5"]'
    },
    content: {
      title: 'Наименование',
      description: 'Наименование сущности, в которую входит выбранная позиция.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ModalNeedShipmentsToSclad-Main"] [data-tour-id="ModalNeedShipmentsToSclad-Column-KolVo-6"]'
    },
    content: {
      title: 'Кол-во',
      description:
        'Количество сущностей по заказам покупателей и заказам склада. Значения приведены отдельно в столбцах «ЗП» и «ЗС».'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ModalNeedShipmentsToSclad-Main"] [data-tour-id="ModalNeedShipmentsToSclad-Column-Zp-9"]'
    },
    content: {
      title: 'ЗП',
      description: 'Количество сущности из строки, заказанное покупателями.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ModalNeedShipmentsToSclad-Main"] [data-tour-id="ModalNeedShipmentsToSclad-Column-Zs-10"]'
    },
    content: {
      title: 'ЗС',
      description:
        'Количество сущности из строки, заказанное складом у производства.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ModalNeedShipmentsToSclad-Main"] [data-tour-id="ModalNeedShipmentsToSclad-Column-PotrebnostNa1Sht-7"]'
    },
    content: {
      title: 'Потребность на 1 шт',
      description:
        'Сколько выбранной сущности требуется на одну штуку позиции из строки. Для материала потребность показана в его единицах измерения.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ModalNeedShipmentsToSclad-Main"] [data-tour-id="ModalNeedShipmentsToSclad-Column-ItogoPoZakazamSklada-8"]'
    },
    content: {
      title: 'Итого по заказам склада',
      description:
        'Общая потребность в выбранной сущности: потребность на одну штуку умножается на количество по заказам склада.'
    }
  }
];
