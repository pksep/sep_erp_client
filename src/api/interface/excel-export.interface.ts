import type {
  GetAssemblePaginationDtoZodType,
  GetMetaloworkingPaginationDtoZodType
} from '@pksep/zod-shared';

export type AssemblyExcelExportColumn =
  | 'number'
  | 'image'
  | 'type'
  | 'designation'
  | 'name'
  | 'ordered'
  | 'startTime'
  | 'calculateNeedsTime'
  | 'calculatedCreateTime'
  | 'complectataionReadiness'
  | 'startTimeDelay'
  | 'productionDelay'
  | 'readinessToComplectation'
  | 'completionToBuild'
  | 'timeComplete';

export type MetalloworkingExcelExportColumn =
  | 'number'
  | 'image'
  | 'designation'
  | 'name'
  | 'calculatedCreateTime'
  | 'calculateNeedsTime'
  | 'orderedByProduction'
  | 'ordered'
  | 'productionDelay'
  | 'workpieceParameters'
  | 'material'
  | 'timeToProduction'
  | 'waste';

export enum ExcelExportStatus {
  queued = 'queued',
  processing = 'processing',
  completed = 'completed',
  failed = 'failed'
}

export interface ICreateAssemblyExcelExport {
  reportType: 'assembly.list';
  columns: AssemblyExcelExportColumn[];
  filters: Omit<GetAssemblePaginationDtoZodType, 'page'>;
}

export interface ICreateMetalloworkingExcelExport {
  reportType: 'metalloworking.list';
  columns: MetalloworkingExcelExportColumn[];
  filters: Omit<GetMetaloworkingPaginationDtoZodType, 'page'>;
}

export type ICreateExcelExport =
  | ICreateAssemblyExcelExport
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
