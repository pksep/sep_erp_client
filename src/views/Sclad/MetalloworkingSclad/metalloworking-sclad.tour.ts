import type { TourStep } from '@/stores/onboarding';

/**
 * @title Заказ склада на металлообработку
 * @type Страница
 */
export const metalloworkingScladTour: TourStep[] = [
  {
    attachTo: { element: '[data-tour-id="MetalloworkingSclad"]' },
    content: {
      title: 'Заказ склада на металлообработку',
      description:
        'Раздел отображает заказы склада на металлообработку и позволяет фильтровать, печатать и архивировать позиции.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="MetalloworkingSclad-OrderFilter"]' },
    content: {
      title: 'Фильтр по заказу',
      description:
        '<a href="https://pksep.github.io/erp_docs/guide/decisions/010-production-task-filters.html#%D1%84%D0%B8%D0%BB%D1%8C%D1%82%D1%80-3-%D1%84%D0%B8%D0%BB%D1%8C%D1%82%D1%80%D0%B0%D1%86%D0%B8%D1%8F-%D0%BF%D0%BE-%D0%B7%D0%B0%D0%BA%D0%B0%D0%B7%D0%B0%D0%BC-%D1%81%D0%BA%D0%BB%D0%B0%D0%B4%D0%B0-isfilteringbystockorder" target="_blank" rel="noopener noreferrer">Фильтр</a> по заказам склада и заказам покупателей из задач на отгрузку.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="MetalloworkingSclad-ParentFilter"]' },
    content: {
      title: 'Фильтр по родителям',
      description:
        'Определяет <a href="https://pksep.github.io/erp_docs/guide/decisions/010-production-task-filters.html#%D1%84%D0%B8%D0%BB%D1%8C%D1%82%D1%80-2-%D1%84%D0%B8%D0%BB%D1%8C%D1%82%D1%80%D0%B0%D1%86%D0%B8%D1%8F-%D0%BF%D0%BE-%D1%80%D0%BE%D0%B4%D0%B8%D1%82%D0%B5%D0%BB%D1%8C%D1%81%D0%BA%D0%B8%D0%BC-%D1%8D%D0%BB%D0%B5%D0%BC%D0%B5%D0%BD%D1%82%D0%B0%D0%BC-dto-byparents" target="_blank" rel="noopener noreferrer">выборку</a> дочерних ПЗ, необходимых для обеспечения комплектующими конкретных родительских изделий, сборок или деталей.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="MetalloworkingSclad-DiscontinuedFilter"]'
    },
    content: {
      title: 'Снято с производства',
      description: 'Фильтр по элементам, которые были сняты с производства.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="MetalloworkingSclad-HeadRow-WarehouseReadinessDate"]'
    },
    content: {
      title: 'Дата требуемой готовности склада',
      description:
        'Необходимая дата производства сущности для отгрузки на склад.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="MetalloworkingScladTable-CalculatedStartTimeDelay"]'
    },
    content: {
      title: 'Просрочка расчётного начала работ, ч',
      description:
        '<a href="https://pksep.github.io/erp_docs/guide/formulas/0001-formulas.html#delay-calculated-start-time" target="_blank" rel="noopener noreferrer">Количество часов</a> просрочки относительно расчётного начала работ.'
    }
  }
];
