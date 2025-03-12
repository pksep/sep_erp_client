import type { IDataTestidProp } from '@/utils/types/types';

export interface ITableProps extends IDataTestidProp {
  responsibleUserId: number | null;
  selectTypeOperation: number | null;
}
