import { IDataTestidProp } from '@/utils/types/types';

export interface IBaseTitleProps extends IDataTestidProp {
  titleTourId?: string;
  onUnmountSupport?: () => void;
}

export interface IBaseTitleEmit {
  (e: 'unmount-support'): void;
}

export interface IRowLabelProps extends IDataTestidProp {
  isCanCopy?: boolean;
}
