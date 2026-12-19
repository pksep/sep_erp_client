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
  '[data-tour-id="AssemblyTable-HeadRow-calculatedStartTimeDelay"]',
  '[data-tour-id="AssemblyTable-HeadRow-calculateNeedsTime"]',
  '[data-tour-id="AssemblyTable-HeadRow-warehouseReadyDate"]',
  '[data-tour-id="AssemblyTable-HeadRow-calculatedCreateTime"]',
  '[data-tour-id="AssemblyTable-HeadRow-productionDelay"]',
  '[data-tour-id="AssemblyTable-HeadRow-orderedByPz"]',
  '[data-tour-id="AssemblyTable-HeadRow-ordered"]',
  '[data-tour-id="AssemblyTable-HeadRow-orderDemand"]',
  '[data-tour-id="AssemblyTable-HeadRow-deficit"]',
  '[data-tour-id="AssemblyTable-HeadRow-countOfSclad"]',
  '[data-tour-id="Assembly-ScrollTable"]',
  '[data-tour-id="Assembly-ColumnButton"]',
  '[data-tour-id="Assembly-ExcelExportButton"]',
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
      title: 'Дата требуемой готовности склада',
      description:
        'Необходимая дата производства сущности для отгрузки на склад. Кнопка в заголовке переключает сортировку по убыванию, по возрастанию и её отключение. По умолчанию сортировка по этому столбцу выключена.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="AssemblyTable-HeadRow-orderedByPz"]' },
    content: {
      title: 'Заказано по ПЗ',
      description:
        'Количество, заказанное по производственным заданиям для этой позиции. Кнопка в заголовке переключает сортировку по количеству.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="AssemblyTable-HeadRow-orderDemand"]' },
    content: {
      title: 'Потребность...',
      description:
        'Сумма произведений потребности в сущности на единицу родителя и потребности по заказам склада на родителя. Рассчитывается для дочерних сущностей.'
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
      description: 'Заказано на складе.'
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
