import { IYModal, IYModalEmit } from '@/UI/interfaces/interfaces';
import { IDataTestidProp } from '@/utils/types/types';

export interface IBaseModalEmit extends IYModalEmit {}

export interface ITemplateRightModalProps extends IYModal, IDataTestidProp {
  actionLable?: string;
  isActiveAction?: boolean;
  isShowPrint?: boolean;
  isActivePrint?: boolean;
  loader?: boolean;
}

export interface ITemplateRightModalEmit extends IYModalEmit {
  (e: 'unmount-print'): void;
  (e: 'unmount-action'): void;
}
