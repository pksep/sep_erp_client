import { IzdType, ProductionOperationType } from '@sep-erp-server/zod-shared';

export interface IShortOperationItem {
  id: number;
  name: string;
  typeOperationId: number;
  total?: number;
  complited?: number;
}

export interface IExecutiveMark {
  id: number;
  dateExecution: string;
  timeExecution: string;
  countComplited: number;
}

export interface IExecutiveTableItem {
  id: number;
  type: IzdType;
  entityId: number;
  productionOperationType: ProductionOperationType;
  attention: boolean;
  description?: string;
  discontinued: boolean;
  shipmentId: number;
  typeLabel: string;
  image?: string;
  designation: string;
  name: string;
  dateShipment: string;
  countByProductionTask: number;
  remaining: number;
  timeToPrepare: string;
  operation: number;
  productionTaskId: number;
  prevOperation?: IShortOperationItem;
  currentOperation?: IShortOperationItem;
  nextOperation?: IShortOperationItem;
  marks: IExecutiveMark[];
}

export interface IExecutiveTableProps {
  items: IExecutiveTableItem[];
}

export interface IExecutiveBodyProps {
  numberTask: string;
  tasks: IExecutiveTableItem[];
  executer?: string;
  dateExecution: Date;
  descripiton?: string;
}
