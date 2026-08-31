import { StockOrderType, tablesEnumConfig } from '@pksep/zod-shared';
import {
  ITableLoadProps,
  ITableProps,
  ITableSortThItem,
  ITableSortThItemWithNumber
} from '@/UI/interfaces/interfaces';

const productionTaskPlanTableConfig = tablesEnumConfig as Record<
  string,
  string | undefined
>;

/**
 * Возвращает ключ общего конфига или совместимое значение для старой версии пакета.
 * @param sortField Стабильное имя поля API сортировки.
 * @returns Значение поля с сохранённым строковым literal-типом.
 */
const getProductionTaskPlanSortField = <TSortField extends string>(
  sortField: TSortField
): TSortField => {
  // До публикации нового zod-shared отсутствующие ключи совпадают с API-именами.
  return (productionTaskPlanTableConfig[sortField] ?? sortField) as TSortField;
};

export const ProductionTaskPlanSortField = {
  calculatedCreateTime: getProductionTaskPlanSortField('calculatedCreateTime'),
  ordered: getProductionTaskPlanSortField('ordered'),
  orderedByProduction: getProductionTaskPlanSortField('orderedByProduction'),
  maxAvailable: getProductionTaskPlanSortField('maxAvailable'),
  deficit: getProductionTaskPlanSortField('deficit'),
  shipmentDeficit: getProductionTaskPlanSortField('shipmentDeficit'),
  productionTaskDeficit: getProductionTaskPlanSortField(
    'productionTaskDeficit'
  ),
  globalProductionTaskDeficit: getProductionTaskPlanSortField(
    'globalProductionTaskDeficit'
  )
} as const;

export type ProductionTaskPlanSortField =
  (typeof ProductionTaskPlanSortField)[keyof typeof ProductionTaskPlanSortField];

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
import { IProductionTaskItem } from './production-task-extenstions';

export interface ICommonTableProps extends ITableLoadProps, ITableProps {
  items: IProductionTaskItem[];
  typeWorking: StockOrderType;
  changePrioryIdx?: boolean;
  deletePosition?: boolean;
  alwaysEnableSelection?: boolean;
  sortable?: boolean;
  alwaysEnableSelection?: boolean;
}

export interface ICommonTableEmits {
  (event: 'unmount-change-position', items: IProductionTaskItem[]): void;
  (event: 'scroll', scrollEvent: Event): void;
  (event: 'unmount-search', searchString: string): void;
  (event: 'unmount-refresh'): void;
  (event: 'unmount-sort', sort: IProductionTaskPlanSortItem[]): void;
}
