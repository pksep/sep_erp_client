import type { IDataTestidProp } from '@/utils/types/types';

export interface IPrintChooseProps extends IDataTestidProp {
  columns: {
    label: string;
  }[];
}
