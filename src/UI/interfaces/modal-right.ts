import type { IYModal } from '@/UI/interfaces/interfaces';
import type { IDataTestidProp } from '@/utils/types/types';

export interface IModalRightProps extends IYModal, IDataTestidProp {
  loader?: boolean;
}

export interface IModalRightEmits {
  (e: 'unmount-close'): void;
  (e: 'unmount-unmounted'): void;
  (e: 'unmount-end-animation'): void;
  (e: 'unmount-support'): void;
  (e: 'unmount-refresh'): void;
}

export interface IModalRightState {
  openModal: boolean;
  hasForbiddenError: boolean;
}
