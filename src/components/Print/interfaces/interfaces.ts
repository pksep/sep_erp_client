import type { IDataTestidProp } from '@/utils/types/types';

export interface IPrintChooseProps extends IDataTestidProp {
  columns: {
    label: string;
  }[];
  translationPrefix: string;
}

export interface IPrintChooseEmits {
  (e: 'choose-columns', columns: Set<number>): void;
  (e: 'close'): void;
}
