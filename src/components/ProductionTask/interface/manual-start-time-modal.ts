import type { IYModal } from '@/UI/interfaces/interfaces';

export interface IManualStartTimeCalendarChange {
  date: Date | null;
}

export interface IManualStartTimeEditorState {
  isOpen: boolean;
  operationPositionId: number | null;
  assignmentId: number | null;
  startTime: Date | string | null;
  isManualStartTime: boolean;
}

export interface IManualStartTimeModalProps extends IYModal {
  isManualStartTime?: boolean;
  startTime?: Date | string | null;
  title?: string;
  showReset?: boolean;
  submitting?: boolean;
}

export interface IManualStartTimeModalEmit {
  (e: 'unmount-close'): void;
  (e: 'unmount-submit', time: Date | null): void;
}
