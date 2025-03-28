import type { IRangeForDatePicker } from 'sep-yui';

export interface IResultWorkTableProps {
  modelValue: {
    users: Array<any>;
    marks: Array<any>;
    userId: number | null;
  };
  dateRange: IRangeForDatePicker;
}

export interface IAbbrevitedTextProps {
  short: string;
  full: string;
  position?: string;
}
