import type { IRangeForDatePicker } from 'sep-yui';
import type { IDataTestidProp } from '@/utils/types/types';
import type { ModelOperation } from '@sep-erp-server/zod-shared';

export interface IResultWorkModel {
  typeOperation?: ModelOperation;
  userIds?: Array<number> | null;
  updateData: boolean;
  searchValue?: string;
}

export interface IResultWorkTableProps {
  modelValue: IResultWorkModel;
  dateRange: IRangeForDatePicker;
}

export interface IAbbrevitedTextProps extends IDataTestidProp {
  short: string;
  full: string;
  position?: string;
}

export interface ITableProps extends IDataTestidProp {
  responsibleUserId: number | null;
  selectTypeOperation: number | null;
}
