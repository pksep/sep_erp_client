import type {
  GetAssemblePaginationDtoZodType,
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
