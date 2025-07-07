import type { IDataTestidProp } from '@/utils/types/types';

export interface IPrintChooseProps extends IDataTestidProp {
  columns: {
    label: string;
  }[];
  translationPrefix: string;
  ignoreElements?: string[];
}

export interface IPrintChooseEmits {
  (e: 'choose-columns', columns: string[]): void;
  (e: 'close'): void;
}
