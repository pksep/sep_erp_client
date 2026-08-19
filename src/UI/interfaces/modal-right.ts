import type { IYModal } from '@/UI/interfaces/interfaces';

export interface IModalRightProps extends IYModal {
  loader?: boolean;
}

export interface IModalRightEmits {
  (e: 'unmount-close'): void;
  (e: 'unmount-unmounted'): void;
  (e: 'unmount-end-animation'): void;
  (e: 'unmount-support'): void;
}

export interface IModalRightState {
  openModal: boolean;
  hasForbiddenError: boolean;
}
