import { IExecutiveTableItemAbstact } from '@/components/ProductionTask/interface';
import { ITableLoadProps } from '@/UI/interfaces/interfaces';
import { IDataTestidProp } from '@/utils/types/types';
import { EnumSubdivision, StockOrderType } from '@pksep/zod-shared';

export interface IWorkloadBodyState {
  type: StockOrderType;
  subdivision: EnumSubdivision | null;
  typeOperationId: string;
  loader: boolean;
}

export interface IWorkloadTableState {
  items: IWorkloadItem[];
  isFetchError: boolean;
}

export interface IUseWorkloadTableReturn {
  state: IWorkloadTableState;
  fetchWorkload: (
    type: StockOrderType,
    subdivision?: EnumSubdivision | null,
    typeOperationId?: number | null
  ) => Promise<void>;
}

export interface IWorkloadDay {
  workDate: string;
  startWorkloadMinutes?: number;
  normHours: number;
  deltaTime: number;
  datesToCheck: {
    calculateDate: string;
    planReadyDate: string;
  }[];
}

export interface IWorkloadExecuter {
  executer: IExecutiveTableItemAbstact;
  isDebt: boolean;
  days: IWorkloadDay[];
}

export interface IWorkloadOperation {
  typeOperationId: number;
  operationName: string;
  isDebt: boolean;
}

export interface IWorkloadItem {
  executer: IExecutiveTableItemAbstact;
  operations: IWorkloadOperation[];
  days: IWorkloadDay[];
  daysMap?: Record<string, IWorkloadDay>;
}

export interface IWorkloadTableProps extends IDataTestidProp, ITableLoadProps {
  items: IWorkloadItem[];
  type: StockOrderType;
  searchValue?: string;
  isFetchError?: boolean;
}

export interface IWorkloadTableEmit {
  (e: 'unmount-refresh'): void;
  (e: 'unmount-search', value: string): void;
}

export interface IWorkloadExecuterTableProps extends IDataTestidProp {
  executers: IWorkloadExecuter[];
  showStartWorkload?: boolean;
  type: StockOrderType;
}

export interface IWorkloadHoursBadgeProps {
  minutes?: number;
}
