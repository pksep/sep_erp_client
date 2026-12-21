import tourActionDescriptions from '@/extensions/tour-action-descriptions.json';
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
        'В карточке комплектации заказа показано, какие позиции и в каком количестве нужны для выбранного заказа.'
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
      description: 'Сущности комплектации сгруппированы по типам.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ModalShipmentComplect-Specification"] [data-tour-id="TableSpecification-Column-Element-1"]'
    },
    content: {
      title: '№',
      description: 'Порядковый номер строки в таблице.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ModalShipmentComplect-Specification"] [data-tour-id="TableSpecification-Column-Oboznachenie-2"]'
    },
    content: {
      title: 'Обозначение',
      description: tourActionDescriptions.shipmentSpecificationDesignation
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ModalShipmentComplect-Specification"] [data-tour-id="TableSpecification-Column-Naimenovanie-3"]'
    },
    content: {
      title: 'Наименование',
      description: tourActionDescriptions.shipmentSpecificationName
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ModalShipmentComplect-Specification"] [data-tour-id="TableSpecification-Column-Ei-4"]'
    },
    content: {
      title: 'ЕИ',
      description: tourActionDescriptions.shipmentSpecificationUnit
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ModalShipmentComplect-Specification"] [data-tour-id="TableSpecification-Column-KolVo-5"]'
    },
    content: {
      title: 'Кол-во',
      description: `${tourActionDescriptions.shipmentSpecificationQuantity} При нулевой потребности показано количество на одно изделие.`
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="ModalShipmentComplect-Button-Pechat-2"]'
    },
    content: {
      title: 'Печать',
      description: tourActionDescriptions.printWithColumns
    }
  },
  {
    attachTo: { element: '[data-tour-id="ModalShipmentComplect-Excel"]' },
    content: {
      title: 'Экспорт в Excel',
      description: tourActionDescriptions.exportWithColumns
    }
  }
];
