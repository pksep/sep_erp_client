import type { TourStep } from '@/stores/onboarding';
import { assemblyTour } from '@/views/Assembly/assembly.tour';

const assemblyScladTourSelectorOrder = [
  '[data-tour-id="Assembly-Main"]',
  '[data-tour-id="Assembly-DetalByOperation"]',
  '[data-tour-id="Assembly-OrderFilter"]',
  '[data-tour-id="Assembly-ParentFilter"]',
  '[data-tour-id="Assembly-TypeFilter"]',
  '[data-tour-id="Assembly-ExecutorFilter"]',
  '[data-tour-id="Assembly-DiscontinuedFilter"]',
  '[data-tour-id="Assembly-Search"]',
  '[data-tour-id="AssemblyTable-HeadRow-TotalCheckbox"]',
  '[data-tour-id="AssemblyTable-HeadRow-Popover"]',
  '[data-tour-id="AssemblyTable-HeadRow-number"]',
  '[data-tour-id="AssemblyTable-HeadRow-image"]',
  '[data-tour-id="AssemblyTable-HeadRow-type"]',
  '[data-tour-id="AssemblyTable-HeadRow-designation"]',
  '[data-tour-id="AssemblyTable-HeadRow-name"]',
  '[data-tour-id="AssemblyTable-HeadRow-startTime"]',
  '[data-tour-id="AssemblyTable-HeadRow-orderedByPz"]',
  '[data-tour-id="AssemblyTable-HeadRow-ordered"]',
  '[data-tour-id="AssemblyTable-HeadRow-calculateNeedsTime"]',
  '[data-tour-id="AssemblyTable-HeadRow-warehouseReadyDate"]',
  '[data-tour-id="AssemblyTable-HeadRow-calculatedCreateTime"]',
  '[data-tour-id="AssemblyTable-HeadRow-complectataionReadiness"]',
  '[data-tour-id="AssemblyTable-HeadRow-startTimeDelay"]',
  '[data-tour-id="AssemblyTable-HeadRow-productionDelay"]',
  '[data-tour-id="AssemblyTable-HeadRow-orderDemand"]',
  '[data-tour-id="AssemblyTable-HeadRow-deficit"]',
  '[data-tour-id="AssemblyTable-HeadRow-countOfSclad"]',
  '[data-tour-id="AssemblyTable-HeadRow-operations"]',
  '[data-tour-id="AssemblyTable-HeadRow-completionPercent"]',
  '[data-tour-id="Assembly-ScrollTable"]',
  '[data-tour-id="Assembly-ColumnButton"]',
  '[data-tour-id="Assembly-PrintButton"]',
  '[data-tour-id="Assembly-ArchiveButton"]'
];

/**
 * @title Сборка на склад
 * @type Страница
 */
export const assemblyScladAdditionalTour: TourStep[] = [
  {
    attachTo: { element: '[data-tour-id="Assembly-DiscontinuedFilter"]' },
    content: {
      title: 'Снято с производства',
      description: 'Фильтр по элементам, которые были сняты с производства.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="AssemblyTable-HeadRow-warehouseReadyDate"]'
    },
    content: {
      title: 'Дата плановой готовности склада',
      description:
        'Необходимая дата производства сущности для отгрузки на склад.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="AssemblyTable-HeadRow-complectataionReadiness"]'
    },
    content: {
      title: 'Готовность к комплектации',
      description:
        'Планируемое время изготовления последней дефицитной детали/сборки/материала.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="AssemblyTable-HeadRow-startTimeDelay"]'
    },
    content: {
      title: 'Просрочка начала работ,ч',
      description: 'Начало работ - готовность к комплектации.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="AssemblyTable-HeadRow-orderDemand"]' },
    content: {
      title: 'Потребность...',
      description:
        'Сумма[("Потребность родителя" * "Потребность по ЗС родителя")] (Актуально для деталей, сборок).'
    }
  },
  {
    attachTo: { element: '[data-tour-id="AssemblyTable-HeadRow-deficit"]' },
    content: {
      title: 'Дефицит',
      description: '"Кол-во" - "Минимальный остаток" + "Потребность по ЗО".'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="AssemblyTable-HeadRow-countOfSclad"]'
    },
    content: {
      title: 'Кол-во',
      description: 'Заказано на производстве.'
    }
  }
];

const assemblyScladTourBySelector = new Map(
  [...assemblyTour, ...assemblyScladAdditionalTour].map(step => [
    step.attachTo.element,
    step
  ])
);

export const assemblyScladTour: TourStep[] = assemblyScladTourSelectorOrder
  .map(selector => assemblyScladTourBySelector.get(selector))
  .filter((step): step is TourStep => Boolean(step));
