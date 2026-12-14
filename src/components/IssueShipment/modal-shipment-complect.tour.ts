import type { TourStep } from '@/stores/onboarding';

/**
 * @title Комплектация отгрузки
 * @type Modal
 */
export const modalShipmentComplectTour: TourStep[] = [
  {
    attachTo: { element: '[data-tour-id="ModalShipmentComplect-Main"]' },
    content: {
      title: 'Комплектация заказа',
      description:
        'Здесь можно проверить, что нужно подготовить для выбранного заказа, открыть полную спецификацию изделия, распечатать таблицу комплектации или выгрузить её в Excel.'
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
    attachTo: {
      element:
        '[data-tour-id="ModalShipmentComplect-Button-PolnayaSpecifikaciya-1"]'
    },
    content: {
      title: 'Полная спецификация',
      description: 'Открывает полную спецификацию изделия из заказа.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="ModalShipmentComplect-Specification"]'
    },
    content: {
      title: 'Таблица комплектации',
      description:
        'В таблице по группам перечислены сборочные единицы, детали, покупные позиции и расходные материалы.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ModalShipmentComplect-Specification"] [data-tour-id="TableSpecification-Column-Element-1"]'
    },
    content: {
      title: '№',
      description: 'Порядковый номер позиции внутри группы спецификации.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ModalShipmentComplect-Specification"] [data-tour-id="TableSpecification-Column-Oboznachenie-2"]'
    },
    content: {
      title: 'Обозначение',
      description:
        'Обозначение позиции спецификации. Нажмите на него, чтобы открыть карточку позиции.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ModalShipmentComplect-Specification"] [data-tour-id="TableSpecification-Column-Naimenovanie-3"]'
    },
    content: {
      title: 'Наименование',
      description: 'Наименование позиции спецификации.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ModalShipmentComplect-Specification"] [data-tour-id="TableSpecification-Column-Ei-4"]'
    },
    content: {
      title: 'ЕИ',
      description: 'Единица измерения количества по позиции.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ModalShipmentComplect-Specification"] [data-tour-id="TableSpecification-Column-KolVo-5"]'
    },
    content: {
      title: 'Кол-во',
      description: 'Количество по позиции на заказанное количество изделий.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="ModalShipmentComplect-Button-Pechat-2"]'
    },
    content: {
      title: 'Печать',
      description:
        'Откройте «Выбор столбцов», отметьте нужные столбцы и нажмите «Печать».'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ModalShipmentComplect-Excel"]' },
    content: {
      title: 'Экспорт в Excel',
      description:
        'Экспортирует данные таблицы в Excel. Откройте «Выбор столбцов», отметьте нужные столбцы и нажмите «Экспортировать». Файл появится в загрузках.'
    }
  }
];
