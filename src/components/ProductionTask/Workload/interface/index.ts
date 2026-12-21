import { IExecutiveTableItemAbstact } from '@/components/ProductionTask/interface';
import { ITableLoadProps } from '@/UI/interfaces/interfaces';
import { IDataTestidProp } from '@/utils/types/types';
import type { ITaskLocation } from '@/views/TaskBoard/interface/task-location';
import type { IRangeForDatePicker } from '@pksep/yui';
import type {
  IWorkloadCalendarResponse,
  IWorkloadChain
} from '@/api/interface/workload-calendar-response.interface';
import type { IWorkloadProject } from './board-task-workload';
import {
  EnumSubdivision,
  ModelTypeOperation,
  StockOrderType,
  WorkloadByEntityDtoZodType
} from '@pksep/zod-shared';

export type IWorkloadFilters = Pick<
  WorkloadByEntityDtoZodType,
  'entityType' | 'subdivision' | 'typeOperationId'
>;

/** Последнее расположение задачи; в старых записях колонка отсутствует. */
export type IWorkloadTaskLocation = Pick<
  ITaskLocation,
  'projectId' | 'boardId'
> &
  Partial<Pick<ITaskLocation, 'columnId'>>;

export interface IWorkloadBodyState {
  type: StockOrderType;
  subdivision: EnumSubdivision | null;
  typeOperationId: string;
  loader: boolean;
  range: IRangeForDatePicker;
}

/** Страница производственной загрузки с признаком неполноты данных доски. */
export interface IWorkloadPage {
  items: IWorkloadItem[];
  isBoardUnavailable: boolean;
}

export interface IWorkloadTableState extends IWorkloadPage {
  dates: string[];
  pendingDates: string[];
  isFetchError: boolean;
  isPaginating: boolean;
  isPaginationError: boolean;
  hasMoreDates: boolean;
}

export interface IUseWorkloadTableReturn {
  state: IWorkloadTableState;
  fetchWorkload: (
    type: StockOrderType,
    subdivision?: EnumSubdivision | null,
    typeOperationId?: number | null,
    range?: IRangeForDatePicker,
    visibleDays?: number,
    preservePosition?: boolean
  ) => Promise<void>;
  fetchNextDays: () => Promise<void>;
}

export interface IWorkloadDay {
  workDate: string;
  chains?: IWorkloadChain[];
  hasReadinessDelay?: boolean;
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
  executer: IWorkloadResource;
  isDebt: boolean;
  days: IWorkloadDay[];
}

export interface IWorkloadOperation {
  typeOperationId: number;
  operationName: string;
  isDebt: boolean;
}

/** Ресурс таблицы; табель связывает исполнителя ERP с пользователем проектов. */
export interface IWorkloadResource extends IExecutiveTableItemAbstact {
  tabel?: string;
}

export interface IWorkloadItem {
  executer: IWorkloadResource;
  operations: IWorkloadOperation[];
  projects?: IWorkloadProject[];
  days: IWorkloadDay[];
  daysMap?: Record<string, IWorkloadDay>;
}

export interface IWorkloadTableProps extends IDataTestidProp, ITableLoadProps {
  items: IWorkloadItem[];
  typeOperations?: ModelTypeOperation[];
  dates?: string[];
  pendingDates?: string[];
  type: StockOrderType;
  searchValue?: string;
  isFetchError?: boolean;
  isPaginationError?: boolean;
  hasMoreDates?: boolean;
}

export interface IWorkloadTableEmit {
  (e: 'unmount-refresh'): void;
  (e: 'workday-updated'): void;
  (e: 'unmount-search', value: string): void;
  (e: 'unmount-paginate'): void;
  (e: 'unmount-create-task', executer: IWorkloadResource): void;
}

export interface IWorkloadExecuterTableProps extends IDataTestidProp {
  executers: IWorkloadExecuter[];
  /** Исполнитель открытой страницы ПЗ; отсутствие значения сохраняет обычный вид таблицы. */
  selectedExecuterId?: number | null;
  isLoading?: boolean;
  showStartWorkload?: boolean;
  /** Формат длительности чч:мм вместо десятичных часов. */
  hoursMinutesFormat?: boolean;
  type: StockOrderType;
}

export interface IWorkloadHoursBadgeProps {
  minutes?: number;
  workdayMinutes?: number;
  hasReadinessDelay?: boolean;
  hoursMinutesFormat?: boolean;
}

export interface IWorkloadWorkdayButtonProps {
  resourceId: number;
  entityType: StockOrderType;
  workDate: string;
  workdayMinutes?: number;
  activeTrigger?: HTMLButtonElement | null;
}

export interface IWorkloadWorkdaySelection
  extends Omit<IWorkloadWorkdayButtonProps, 'activeTrigger'> {
  trigger: HTMLButtonElement;
}

export interface IWorkloadWorkdayButtonEmit {
  (e: 'open', selection: IWorkloadWorkdaySelection): void;
}

export interface IWorkloadWorkdayEditorExpose {
  activeTrigger: HTMLButtonElement | null;
  open: (selection: IWorkloadWorkdaySelection) => Promise<void>;
}

export interface IWorkloadWorkdayEditorEmit {
  (e: 'saved'): void;
}

export interface IWorkloadExecuterTableEmit {
  (e: 'workday-updated'): void;
  (e: 'task-created'): void;
}

export type IWorkloadResourceFilter = Pick<
  WorkloadByEntityDtoZodType,
  'userId' | 'equipmentId' | 'typeOperationId'
>;

export interface IWorkloadExecuterState {
  data: IWorkloadCalendarResponse[];
  items: IWorkloadExecuter[];
  isLoading: boolean;
}

export interface IUseWorkloadExecuterTable {
  state: IWorkloadExecuterState;
  fetchWorkload: (
    type: StockOrderType,
    entity?: IWorkloadResourceFilter
  ) => Promise<void>;
}

export type IUseWorkloadTable = IUseWorkloadTableReturn;
