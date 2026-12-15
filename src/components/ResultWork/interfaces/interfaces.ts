import type { IDataTestidProp } from '@/utils/types/types';
import type { IOption, IOptionWithHint } from '@/components/interface';
import type { ITablePageWindowState } from '@/extensions/interface/table-page-window';
import type { TCroppedUser } from '@/stores/interfaces/users';
import type { IRangeForDatePicker } from '@/utils/interface';
import type {
  GetResultWorkingPaginationDto,
  ModelMarks,
  ModelOperation
} from '@pksep/zod-shared';
import type { Ref } from 'vue';
import {
  ITableEmit,
  ITableItemPopover,
  ITableLoadProps,
  ITableProps,
  ITableRefreshEmit
} from '@/UI/interfaces/interfaces';

export interface IResultWorkModel {
  typeOperation?: ModelOperation;
  userIds?: Array<number> | null;
  updateData: boolean;
  searchValue?: string;
}

export interface IResultWorkTableProps extends ITableProps, ITableLoadProps {
  items: ModelMarks[];
  totalTime: number | undefined;
  rowOffset?: number;
  forPrint?: boolean;
  isErrorFetch?: boolean;
  selectedColumns?: ReadonlySet<string>;
}

export interface IResultWorkTableEmit extends ITableEmit, ITableRefreshEmit {}

export interface IResultWorkTableItem extends ModelMarks, ITableItemPopover {
  entity?: {
    id: number;
    name: string;
    designation: string;
    articl: string;
    attention: boolean;
    description: string;
    discontinued: boolean;
    ava?: { path: string };
  };
  entityType?: string;
}

export type ResultWorkFilters = Omit<GetResultWorkingPaginationDto, 'page'>;

export interface IResultWorkTableOptions {
  filters?: {
    responsibleUserIds?: number[];
    selectTypeOperation?: number | null;
    rangeStart?: Date | null;
    rangeEnd?: Date | null;
    q?: string;
  };
}

export interface IResultWorkDetailsState {
  searchString: string;
  responsibleUserIds: number[];
  selectTypeOperation: number | null;
  resultTime: number;
  userInitials: IOptionWithHint[];
  choosenUsers: string[];
  allTypeOperations: IOption<string>[];
}

export interface IResultWorkTableState
  extends IResultWorkDetailsState,
    ITablePageWindowState<ModelMarks> {}

export interface IResultWorkTable {
  state: IResultWorkTableState;
  range: Ref<IRangeForDatePicker>;
  handleRange(range?: IRangeForDatePicker | null): void;
  reloadMarks(): Promise<void>;
  retryMarks(): Promise<void>;
  callPagination(event: Event): Promise<void>;
  handleSearch(value: string): void;
  reset(): void;
  unmountUser(users: TCroppedUser[]): void;
  initUsersFilter(): Promise<void>;
  clearUserFilter(): void;
  initOperation(): Promise<void>;
  unmountOperation(value: string): void;
  getExcelExportFilters(): ResultWorkFilters;
  getPrintItems(): Promise<ModelMarks[] | undefined | null>;
}

export interface IAbbrevitedTextProps extends IDataTestidProp {
  short: string;
  full: string;
  position?: string;
}
