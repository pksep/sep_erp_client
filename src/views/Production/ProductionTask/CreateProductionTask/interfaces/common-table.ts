import { StockOrderType } from '@pksep/zod-shared';
import {
  ITableLoadProps,
  ITableProps,
  ITableSortThItem,
  ITableSortThItemWithNumber
} from '@/UI/interfaces/interfaces';

export enum ProductionTaskPlanSortField {
  calculatedCreateTime = 'calculatedCreateTime',
  ordered = 'ordered',
  orderedByProduction = 'orderedByProduction',
  maxAvailable = 'maxAvailable',
  deficit = 'deficit',
  shipmentDeficit = 'shipmentDeficit',
  productionTaskDeficit = 'productionTaskDeficit',
  globalProductionTaskDeficit = 'globalProductionTaskDeficit'
}

export type IProductionTaskPlanSortItem =
  ITableSortThItem<ProductionTaskPlanSortField>;

export type IProductionTaskPlanSortColumn =
  ITableSortThItemWithNumber<ProductionTaskPlanSortField>;

export const DEFAULT_PRODUCTION_TASK_PLAN_SORT: IProductionTaskPlanSortItem[] =
  [
    {
      sortField: ProductionTaskPlanSortField.calculatedCreateTime,
      sortDesc: false
    },
    {
      sortField: ProductionTaskPlanSortField.maxAvailable,
      sortDesc: true
    }
  ];

export const DEFAULT_ASSEMBLE_PRODUCTION_TASK_PLAN_SORT: IProductionTaskPlanSortItem[] =
  [
    {
      sortField: ProductionTaskPlanSortField.maxAvailable,
      sortDesc: true
    }
  ];

/**
 * Возвращает начальные правила с учётом доступных колонок типа производства.
 * @param typeWorking Тип страницы создания производственного задания.
 * @returns Сортировки в порядке их серверного приоритета.
 */
export const getDefaultProductionTaskPlanSort = (
  typeWorking: StockOrderType
): IProductionTaskPlanSortItem[] => {
  // На сборке отсутствующая требуемая дата не должна участвовать в сортировке.
  return typeWorking === StockOrderType.metall
    ? DEFAULT_PRODUCTION_TASK_PLAN_SORT
    : DEFAULT_ASSEMBLE_PRODUCTION_TASK_PLAN_SORT;
};

export interface ICommonTableProps extends ITableLoadProps, ITableProps {
  items: any[];
  typeWorking: StockOrderType;
  changePrioryIdx?: boolean;
  deletePosition?: boolean;
  alwaysEnableSelection?: boolean;
  sortable?: boolean;
}

export interface ICommonTableEmits {
  (event: 'unmount-change-position', items: any[]): void;
  (event: 'scroll', scrollEvent: Event): void;
  (event: 'unmount-search', searchString: string): void;
  (event: 'unmount-refresh'): void;
  (event: 'unmount-sort', sort: IProductionTaskPlanSortItem[]): void;
}
