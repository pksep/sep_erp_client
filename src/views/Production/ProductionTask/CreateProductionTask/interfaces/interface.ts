import {
  PlanForProductionTaskDtoZodType,
  ProductionTaskDecompositionPositionZodType,
  SortReadinesEnum,
  StockOrderType
} from '@pksep/zod-shared';
import { OrderTypeEnum } from '../../enums/enum';
import { IDataTestidProp } from '@/utils/types/types';
import { IYModal } from '@/UI/interfaces/interfaces';
import type { IRangeForDatePicker } from '@pksep/yui';
import { ITagOption } from '@/components/interface';
import type { IProductionTaskPlanSortItem } from './common-table';
import type { LocationQueryValue } from 'vue-router';

export type CreateProductionTaskQueryValue =
  | LocationQueryValue
  | LocationQueryValue[];

export type IFilterObjectProdTask = Omit<
  PlanForProductionTaskDtoZodType,
  'range' | 'assembleIds' | 'deficitFilteringType' | 'sort'
> & {
  range: IRangeForDatePicker | PlanForProductionTaskDtoZodType['range'] | null;
  assembleIds?: number[] | null;
  deficitFilteringType?: PlanForProductionTaskDtoZodType['deficitFilteringType'];
  shouldReadinessToComplectation?: boolean;
  sort?: IProductionTaskPlanSortItem[];
};

export enum CreateProductionTaskMode {
  create = 'create',
  append = 'append',
  decomposition = 'decomposition'
}

export interface IProdTaskState {
  filterObject: IFilterObjectProdTask;
  readinessOptions: ITagOption<SortReadinesEnum>[];
  operations: any[];
}

export interface IDescriptionFilters {
  byOrder: {
    customer: OrderTypeEnum;
    orderId: number | null | number[];
  };
  onlyDeficit: boolean;
  childrenByProductionTaskIds: number[] | null;
  byParents: {
    cbedIds: number[];
    productIds: number[];
  };
  typeOperationIds: number[];
}

export interface ICreateProductionTask extends IDataTestidProp {
  productionOperationType?: StockOrderType;
  q?: CreateProductionTaskQueryValue;
  parentIds?: CreateProductionTaskQueryValue;
  ordersIds?: CreateProductionTaskQueryValue;
  orderType?: CreateProductionTaskQueryValue;
  typeOperationIds?: CreateProductionTaskQueryValue;
  productionTaskIds?: CreateProductionTaskQueryValue;
  rangeStart?: CreateProductionTaskQueryValue;
  rangeEnd?: CreateProductionTaskQueryValue;
  sortReadiness?: CreateProductionTaskQueryValue;
  deficitFilter?: CreateProductionTaskQueryValue;
  shouldReadinessToComplectation?: CreateProductionTaskQueryValue;
  productionTaskId?: number;
  excludeIds?: number[];
  mode?: CreateProductionTaskMode;
  decompositionPositions?: ProductionTaskDecompositionPositionZodType[];
  /** Владелец модалки выполняет разделение и удерживает кнопку до его завершения. */
  submitting?: boolean;
}

export interface IModalProductionTaskProps extends IYModal {
  productionOperationType?: StockOrderType;
}

export interface IModalPTSortProps extends ICreateProductionTask, IYModal {}
