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
        'Расчётное начало работ минус начало работ той же операции, в рабочих часах. Если одной из дат нет, отображается прочерк.'
    }
  }
];
