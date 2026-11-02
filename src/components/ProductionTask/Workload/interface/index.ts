import { IExecutiveTableItemAbstact } from '@/components/ProductionTask/interface';
import { ITableLoadProps } from '@/UI/interfaces/interfaces';
import { IDataTestidProp } from '@/utils/types/types';
import { StockOrderType } from '@pksep/zod-shared';

export interface IWorkloadDay {
  workDate: string;
  startWorkloadMinutes?: number;
  workdayMinutes?: number;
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
  isFetchError?: boolean;
}

export interface IWorkloadTableEmit {
  (e: 'unmount-refresh'): void;
  (e: 'workday-updated'): void;
}

export interface IWorkloadWorkdayEditorProps {
  resourceId: number;
  entityType: StockOrderType;
  workDate: string;
  workdayMinutes?: number;
}

export interface IWorkloadWorkdayEditorEmit {
  (e: 'saved'): void;
}

export interface IWorkloadExecuterTableEmit {
  (e: 'workday-updated'): void;
}

export interface IWorkloadExecuterTableProps extends IDataTestidProp {
  executers: IWorkloadExecuter[];
  showStartWorkload?: boolean;
  type: StockOrderType;
}

export interface IWorkloadHoursBadgeProps {
  minutes?: number;
}
