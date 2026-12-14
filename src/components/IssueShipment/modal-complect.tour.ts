import type { TourStep } from '@/stores/onboarding';

/**
 * @title Комплект отгрузки
 * @type Modal
 */
export const modalComplectTour: TourStep[] = [
  {
    attachTo: { element: '[data-tour-id="ModalComplect-ShipmentWindow"]' },
    content: {
      title: 'Комплектация заказа',
      description:
        'Здесь можно проверить состав комплекта для выбранной позиции заказа. Сохранённую комплектацию можно распечатать или выгрузить в Excel.'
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
        'В таблице перечислены детали и сборочные единицы с обозначениями и количеством на заказ. Нажмите на обозначение или наименование, чтобы открыть карточку позиции.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ModalComplect-Column-Number"]' },
    content: {
      title: '№',
      description: 'Порядковый номер позиции в комплекте.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ModalComplect-Column-Remove"]' },
    content: {
      title: 'Удаление позиции',
      description:
        'Значок удаления в строке предназначен для исключения позиции из комплекта при редактировании.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ModalComplect-Column-Designation"]' },
    content: {
      title: 'Обозначение',
      description:
        'Обозначение позиции комплекта. Нажмите на обозначение детали или сборочной единицы, чтобы открыть её карточку.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ModalComplect-Column-Name"]' },
    content: {
      title: 'Наименование',
      description: 'Наименование позиции комплекта.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ModalComplect-Column-Quantity"]' },
    content: {
      title: 'Кол-во',
      description:
        'Количество по позиции на весь заказ. В режиме редактирования здесь доступно поле ввода.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ModalComplect-Print"]' },
    content: {
      title: 'Печать',
      description:
        'Откройте «Выбор столбцов», отметьте нужные столбцы и нажмите «Печать».'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ModalComplect-Excel"]' },
    content: {
      title: 'Экспорт в Excel',
      description:
        'Экспортирует данные таблицы в Excel. Откройте «Выбор столбцов», отметьте нужные столбцы и нажмите «Экспортировать». Файл появится в загрузках.'
    }
  }
];
