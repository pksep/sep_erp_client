import type { IDataTestidProp } from '@/utils/types/types';

export enum ExportTypesEnum {
  excel = 'excel',
  pdf = 'pdf'
}

export interface IPrintChooseProps extends IDataTestidProp {
  type?: ExportTypesEnum;
  columns: {
    label: string;
  }[];
  translationPrefix: string;
  ignoreElements?: string[];
}

export interface IPrintChooseEmits {
  (e: 'choose-columns', columns: Set<number>): void;
  (e: 'close'): void;
}
