import type { IRangeForDatePicker } from 'sep-yui';
import type { IDataTestidProp } from '@/utils/types/types';

export interface IResultWorkTableProps {
  modelValue: {
    users: Array<any>;
    marks: Array<any>;
    userId: number | null;
  };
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
