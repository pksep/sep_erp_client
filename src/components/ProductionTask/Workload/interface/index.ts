import { IExecutiveTableItemAbstact } from '@/components/ProductionTask/interface';
import { IDataTestidProp } from '@/utils/types/types';
import { StockOrderType } from '@pksep/zod-shared';

export interface IWorkloadDay {
  workDate: string;
  normHours: number;
  deltaTime: number;
  datesToCheck: {
    calculateDate: string;
    planReadyDate: string;
  }[];
}

export interface IWorkloadExecuter {
  executer: IExecutiveTableItemAbstact;
  days: IWorkloadDay[];
}

export interface IWorkloadItem {
  typeOperationId: number;
  operationName: string;
  executers: IWorkloadExecuter[];
}

export interface IWorkloadTableProps extends IDataTestidProp {
  items: IWorkloadItem[];
  type: StockOrderType;
}

export interface IWorkloadExecuterTableProps extends IDataTestidProp {
  executers: IWorkloadExecuter[];
  type: StockOrderType;
}
