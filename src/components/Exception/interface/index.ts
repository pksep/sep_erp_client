import { ITableEmit, ITableLoadProps } from '@/UI/interfaces/interfaces';
import { IDataTestidProp } from '@/utils/types/types';
import { IzdType } from '@pksep/zod-shared';

export interface IExceptionBodyProps extends IDataTestidProp {
  type: IzdType;
}

export interface IExceptionItem {
  id: number;
  value: string;
  type: 'designation' | 'articul';
}

export interface IExceptionTableProps extends IDataTestidProp, ITableLoadProps {
  items: IExceptionItem[];
  type: IzdType;
}

export interface IExceptionTableEmit extends ITableEmit {
  (e: 'unmount-select', id: number | null): void;
}
