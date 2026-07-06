import type { IDataTestidProp } from '@/utils/types/types';
import type { ModelMarks, ModelOperation } from '@pksep/zod-shared';
import {
  ITableEmit,
  ITableLoadProps,
  ITableProps
} from '@/UI/interfaces/interfaces';

export interface IResultWorkModel {
  typeOperation?: ModelOperation;
  userIds?: Array<number> | null;
  updateData: boolean;
  searchValue?: string;
}

export interface IResultWorkTableProps extends ITableProps, ITableLoadProps {
  items: ModelMarks[];
  totalTime: number | undefined;
}

export interface IResultWorkTableEmit extends ITableEmit {}

export interface IAbbrevitedTextProps extends IDataTestidProp {
  short: string;
  full: string;
  position?: string;
}
