import type { IYModal } from '@/UI/interfaces/interfaces';

export interface IManualStartTimeModalProps extends IYModal {
  isManualStartTime?: boolean;
  startTime?: Date | string | null;
}

export interface IManualStartTimeModalEmit {
  (e: 'unmount-close'): void;
  (e: 'unmount-submit', time: Date | null): void;
}
