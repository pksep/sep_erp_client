import { IDataTestidProp } from '@/utils/types/types';

export enum ExportTypesEnum {
  excel = 'excel',
  pdf = 'pdf'
}

export interface IExportTableItems<T extends string | number> {
  label: string;
  value: T;
}

export interface IExportTableProps<T extends string | number>
  extends IDataTestidProp {
  columns: IExportTableItems<T>[];
  translationPrefix: string;
  type?: ExportTypesEnum;
}

export interface IExportTableEmits {
  (e: 'select', item: Set<string | number>): void;
  (e: 'print'): void;
  (e: 'cancel'): void;
}
