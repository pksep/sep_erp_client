import {
  ITableLoadProps,
  ITableProps,
  ITableRefreshEmit,
  ITableSortEmit
} from '@/UI/interfaces/interfaces';
import { IDataTestidProp } from '@/utils/types/types';
import {
  ModelProductDeficit,
  OrderTypeEnum,
  ProductionPlanSortField,
  statusWorkingsDeficit
} from '@pksep/zod-shared';
import type { LocationQueryValue } from 'vue-router';
import { IExtenstionOptions } from '@/utils/extensions/interface';

export interface IDeficitIzdTableFilters {
  searchString?: string;
  selectEnumStatus?: statusWorkingsDeficit;
  ordersIds?: number[];
  orderType?: OrderTypeEnum;
  isDiscontinued?: LocationQueryValue;
  warehouseReadinessDateFilter?: LocationQueryValue;
}

export interface IDeficitIzdTableOptions extends IExtenstionOptions {
  filters?: IDeficitIzdTableFilters;
}

export interface IDeficitIzdRouteProps {
  q?: string;
  statusWorking?: statusWorkingsDeficit;
  ordersIds?: string[];
  orderType?: OrderTypeEnum;
  isDiscontinued?: LocationQueryValue;
  warehouseReadinessDateFilter?: LocationQueryValue;
}

export interface IDeficitIzdTableProps
  extends IDataTestidProp,
    ITableLoadProps,
    ITableProps {
  products: (ModelProductDeficit & {
    warehouseReadinessDate?: string | null;
  })[];
  isErrorFetch?: boolean;
  selectedColumns?: ReadonlySet<string>;
}

export interface IDeficitIzdTableEmit
  extends ITableRefreshEmit,
    ITableSortEmit<
      Extract<
        ProductionPlanSortField,
        ProductionPlanSortField.warehouseReadinessDate
      >
    > {
  (e: 'unmount-search', value: string): void;
  (e: 'unmount-click', id: number): void;
  (e: 'unmount-scroll', event: Event): void;
  (e: 'unmount-select', items: ModelProductDeficit[]): void;
  (e: 'unmount-open-description', description: string): void;
  (e: 'unmount-open-order', id: number): void;
  (e: 'unmount-open-product', id: number): void;
}

export type TProductDeficitStatus = 'green' | 'red';

export interface IProductDeficitWithProps extends ModelProductDeficit {
  isSelect: boolean;
  isDeficit: boolean;
  isActualDeficit: boolean;
  status: statusWorkingsDeficit.notOrder | statusWorkingsDeficit.order;
  statusColor: TProductDeficitStatus;
  popoverOptions: { value: string; function: () => void }[];
  datePlane: string;
  datePlaneReadyStorage: string;
  recommendedBalance: number;
  warehouseReadinessDate: string | null;
}
