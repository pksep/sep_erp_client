import {
  ITableEmit,
  ITableLoadProps,
  IYModal,
  IYModalEmit
} from '@/UI/interfaces/interfaces';
import { ModeInteractionEnum } from '@/utils/enums';
import { IDataTestidProp } from '@/utils/types/types';
import { EnumExclusionType, IzdType } from '@pksep/zod-shared';
import type { ModelExclusion } from '@pksep/zod-shared';

export interface IExceptionBodyProps extends IDataTestidProp {
  type: IzdType;
  dataTourPrefix?: string;
}

export interface IExceptionItem {
  id: number;
  value: string;
  exceptiontype: EnumExclusionType;
  entityType: IzdType;
}

export interface IExceptionTableProps extends IDataTestidProp, ITableLoadProps {
  items: IExceptionItem[];
  type: IzdType;
  dataTourPrefix?: string;
}

export interface IExceptionTableEmit extends ITableEmit {
  (e: 'unmount-select', id: number | null): void;
}

export interface IExceptionModalProps extends IYModal {
  mode: ModeInteractionEnum;
  entityType: IzdType;
  exceptionId?: number | null;
}

export interface IExceptionModalEmit extends IYModalEmit {
  (e: 'unmount-save', item: ModelExclusion): void;
}
