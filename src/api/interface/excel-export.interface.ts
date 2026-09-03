import type {
  GetAssembleByOperationPaginationDtoZodType,
  GetAssemblePaginationDtoZodType,
  GetAssembleScladPaginationDtoZodType,
  GetMetaloworkingPaginationDtoZodType,
  tablesEnumConfig
} from '@pksep/zod-shared';
import type { AssemblyTableColumn } from '@/utils/interface/assembly-table';

export enum ExcelExportStatus {
  queued = 'queued',
  processing = 'processing',
  completed = 'completed',
  failed = 'failed'
}

export interface ICreateAssemblyExcelExport {
  reportType: 'assembly.list';
  columns: AssemblyTableColumn[];
  filters: Omit<GetAssemblePaginationDtoZodType, 'page'>;
}

export interface ICreateMetalloworkingExcelExport {
  reportType: 'metalloworking.list';
  columns: tablesEnumConfig[];
  filters: Omit<GetMetaloworkingPaginationDtoZodType, 'page'>;
}

export type AssemblyOperationExcelExportColumn =
  | 'number'
  | 'image'
  | 'type'
  | 'designation'
  | 'name'
  | 'count'
  | 'status'
  | 'maked'
  | 'remainder'
  | 'preTime'
  | 'auxTime'
  | 'mainTime'
  | 'dateExecution'
  | 'countOfComplete'
  | 'executor';

export interface ICreateAssemblyOperationExcelExport {
  reportType: 'assembly.operation-list';
  columns: AssemblyOperationExcelExportColumn[];
  filters: Omit<GetAssembleByOperationPaginationDtoZodType, 'page'>;
}

export type OperationPathExcelExportColumn =
  | 'number'
  | 'operation'
  | 'startTime'
  | 'requiredTime'
  | 'calculatedTime'
  | 'unitTime'
  | 'totalTime'
  | 'remainingTime'
  | 'completionPercent'
  | 'maked'
  | 'remainder'
  | 'dateExecution'
  | 'countOfComplete'
  | 'executor';

export type OperationPathExcelExportSourceType = 'assembly' | 'metalworking';

export interface ICreateOperationPathExcelExport {
  reportType: 'production.operation-path';
  columns: OperationPathExcelExportColumn[];
  filters: {
    sourceType: OperationPathExcelExportSourceType;
    sourceId: number;
  };
}

export type AssemblyStockOrderExcelExportColumn =
  | 'number'
  | 'image'
  | 'type'
  | 'designation'
  | 'name'
  | 'startTime'
  | 'orderedByPz'
  | 'ordered'
  | 'calculateNeedsTime'
  | 'warehouseReadyDate'
  | 'complectataionReadiness'
  | 'calculatedCreateTime'
  | 'startTimeDelay'
  | 'productionDelay'
  | 'orderDemand'
  | 'deficit'
  | 'countOfSclad';

export interface ICreateAssemblyStockOrderExcelExport {
  reportType: 'assembly.stock-order-list';
  columns: AssemblyStockOrderExcelExportColumn[];
  filters: Omit<GetAssembleScladPaginationDtoZodType, 'page'>;
}

export type ICreateExcelExport =
  | ICreateAssemblyExcelExport
  | ICreateAssemblyOperationExcelExport
  | ICreateOperationPathExcelExport
  | ICreateAssemblyStockOrderExcelExport
  | ICreateMetalloworkingExcelExport;

export interface IExcelExportCreated {
  id: string;
  status: ExcelExportStatus.queued;
}

export interface IExcelExportState {
  id: string;
  status: ExcelExportStatus;
  rowCount?: number;
  error?: string;
}
