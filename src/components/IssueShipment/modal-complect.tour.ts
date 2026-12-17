import tourActionDescriptions from '@/extensions/tour-action-descriptions.json';
import type { TourStep } from '@/stores/onboarding';

/**
 * @title Комплектация заказа
 * @type Modal
 */
export const modalComplectTour: TourStep[] = [
  {
    attachTo: { element: '[data-tour-id="ModalComplect-ShipmentWindow"]' },
    content: {
      title: 'Комплектация заказа',
      description:
        'В окне показан состав комплекта для выбранной позиции заказа.'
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
    attachTo: { element: '[data-tour-id="ModalComplect-ShipmentTable"]' },
    content: {
      title: 'Состав комплекта',
      description:
        'В таблице перечислены сущности, входящие в комплект, и их количество на весь заказ.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ModalComplect-Column-Number"]' },
    content: {
      title: '№',
      description: 'Порядковый номер строки в таблице.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ModalComplect-Column-Remove"]' },
    content: {
      title: 'Удаление сущности',
      description:
        'Значок удаления в строке предназначен для исключения сущности из комплекта при редактировании.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ModalComplect-Column-Designation"]' },
    content: {
      title: 'Обозначение',
      description: 'Обозначение сущности.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ModalComplect-Column-Name"]' },
    content: {
      title: 'Наименование',
      description:
        'Наименование сущности. По нажатию открывается краткая информация.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ModalComplect-Column-Quantity"]' },
    content: {
      title: 'Кол-во',
      description:
        'Количество сущности на весь заказ. В режиме редактирования здесь доступно поле ввода.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ModalComplect-Print"]' },
    content: {
      title: 'Печать',
      description: `${tourActionDescriptions.printWithColumns} Доступно для сохранённой комплектации в режиме просмотра.`
    }
  },
  {
    attachTo: { element: '[data-tour-id="ModalComplect-Excel"]' },
    content: {
      title: 'Экспорт в Excel',
      description: `${tourActionDescriptions.exportWithColumns} Доступно для сохранённой комплектации в режиме просмотра.`
    }
  }
];
