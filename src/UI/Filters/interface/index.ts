import type { ActionHistoryType } from '@/extensions/actions/interface';
import { IDataTestidProp } from '@/utils/types/types';
import { ModelTypeOperation, WorkStartCalcTypeFilter } from '@pksep/zod-shared';

export interface IFilterTypeOption<T> {
  value: T;
  label: string;
  type:
    | 'green'
    | 'red'
    | 'pink'
    | 'orange'
    | 'yellow'
    | 'violet'
    | 'blue'
    | 'light-blue'
    | 'contrast-blue'
    | 'default';
}

export interface IFilterTypeProps<T> extends IDataTestidProp {
  label?: string;
  title?: string;
  placeholder?: string;
  selectedValues?: T[];
  maxShowCount?: number;
  multiply?: boolean;
  showClearButton?: boolean;
  options: IFilterTypeOption<T>[];
}

export interface IFilterTypeEmit<T> {
  (e: 'unmount-change', values: T[]): void;
}

export interface IFilterActionTypeProps extends IDataTestidProp {
  includeCategory?: ActionHistoryType[];
  additionalCategories?: ActionHistoryType[];
}

export interface IFilterUserProps extends IDataTestidProp {}

export interface IFilterTypeMaterialProps extends IDataTestidProp {
  instance: number;
}

export interface IFilterTypeMaterialEmit {
  (e: 'unmount-change', values: string[] | string): void;
}

export interface IFilterSubdivisionProps extends IDataTestidProp {
  disabled?: boolean;
}

export interface IFilterStartTimeProps extends IDataTestidProp {
  isPosibleToClear?: boolean;
  disabled?: boolean;
  includeBoardTasks?: boolean;
}

/** Задачи досок — отдельный выбор интерфейса вне производственного API. */
export type WorkStartCalcTypeSelection =
  | Exclude<
      WorkStartCalcTypeFilter,
      | WorkStartCalcTypeFilter.byPrevOperation
      | WorkStartCalcTypeFilter.byNextOperation
    >
  | 'board';

export interface IFilterTypeOperationProps extends IDataTestidProp {
  disabled?: boolean;
}

export interface IFilterTypeOperationEmit {
  (e: 'change', value: string): void;
  (e: 'loaded', operations: ModelTypeOperation[]): void;
}
