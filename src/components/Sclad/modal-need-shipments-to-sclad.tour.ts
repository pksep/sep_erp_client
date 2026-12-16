import type { TourStep } from '@/stores/onboarding';

/**
 * @title Принадлежность
 * @type Modal
 */
export const modalNeedShipmentsToScladTour: TourStep[] = [
  {
    attachTo: { element: '[data-tour-id="ModalNeedShipmentsToSclad-Main"]' },
    content: {
      title: 'Принадлежность',
      description:
        'Здесь видно, в какие позиции входит выбранный материал или компонент и сколько его требуется для заказов склада.'
    },
    options: {
      popper: {
        placement: 'bottom-start',
        modifiers: [
          {
            name: 'preventOverflow',
            options: { altAxis: true, padding: 16, tether: false }
          }
        ]
      }
    }
  },
  {
    attachTo: { element: '[data-tour-id="ModalNeedShipmentsToSclad-Name"]' },
    content: {
      title: 'Выбранная позиция',
      description:
        'Наименование позиции, для которой показана принадлежность. Значок копирования позволяет скопировать текст.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="ModalNeedShipmentsToSclad-Designation"]'
    },
    content: {
      title: 'Обозначение выбранной позиции',
      description:
        'Обозначение позиции, для которой открыто окно. Значок копирования позволяет скопировать текст.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="ModalNeedShipmentsToSclad-ParentsTable"]'
    },
    content: {
      title: 'Потребность по заказам склада',
      description:
        'Таблица показывает позиции, в состав которых входит выбранный компонент или материал, и заказанное количество по каждой из них.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="ModalNeedShipmentsToSclad-Column-Element-1"]'
    },
    content: {
      title: '№',
      description: 'Порядковый номер строки в таблице.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="ModalNeedShipmentsToSclad-Column-Stolbec2-2"]'
    },
    content: {
      title: 'Меню действий',
      description: 'В меню по троеточию доступны: «Список заказов».'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="ModalNeedShipmentsToSclad-Column-Tip-3"]'
    },
    content: {
      title: 'Тип',
      description:
        'Тип позиции из строки. ИЗД обозначает изделие, СБ — сборочную единицу, Д — деталь.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ModalNeedShipmentsToSclad-Column-Oboznachenie-4"]'
    },
    content: {
      title: 'Обозначение',
      description:
        'Обозначение позиции. По нажатию на обозначение открывается карточка.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ModalNeedShipmentsToSclad-Column-Naimenovanie-5"]'
    },
    content: {
      title: 'Наименование',
      description: 'Наименование позиции.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="ModalNeedShipmentsToSclad-Column-KolVo-6"]'
    },
    content: {
      title: 'Кол-во',
      description:
        'Количество позиции из строки по заказам покупателей и по заказам склада.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="ModalNeedShipmentsToSclad-Column-Zp-9"]'
    },
    content: {
      title: 'ЗП',
      description: 'Количество позиции из строки по заказам покупателей.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="ModalNeedShipmentsToSclad-Column-Zs-10"]'
    },
    content: {
      title: 'ЗС',
      description:
        'Количество позиции из строки, заказанное складом у производства.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ModalNeedShipmentsToSclad-Column-PotrebnostNa1Sht-7"]'
    },
    content: {
      title: 'Потребность на 1 шт',
      description:
        'Сколько выбранного компонента или материала нужно на одну штуку позиции из строки. Для материала количество показано в его единицах измерения.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ModalNeedShipmentsToSclad-Column-ItogoPoZakazamSklada-8"]'
    },
    content: {
      title: 'Итого по заказам склада',
      description:
        'Потребность на одну штуку, умноженная на количество позиции из строки по заказам склада.'
    }
  }
];
