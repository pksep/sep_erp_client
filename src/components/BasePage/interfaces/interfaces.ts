import { IDataTestidProp } from '@/utils/types/types';

export interface IBasePageProps extends IDataTestidProp {
  onUnmountSupport?: () => void;
}

export interface IBasePageEmit {
  (e: 'unmount-support'): void;
}

export interface IPageStepsProps extends IDataTestidProp {
  disabledNext?: boolean;
  disabledPrev?: boolean;
  initialStep?: number;
  translateX?: number;
}
