import type { ITableItemPopoverOption } from '@/UI/interfaces/interfaces';
import type { IDataTestidProp } from '@/utils/types/types';

export interface IActionPopoverProps extends IDataTestidProp {
  isShow?: boolean;
  options: ITableItemPopoverOption[];
  tooltip?: string;
}

export interface IActionPopoverEmit {
  (e: 'close'): void;
}
