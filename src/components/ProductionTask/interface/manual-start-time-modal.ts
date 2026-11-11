import type { IYModal } from '@/UI/interfaces/interfaces';

export interface IManualStartTimeCalendarChange {
  date: Date | null;
}

export type ManualStartTimeUnit = 'hours' | 'minutes';

export interface IManualStartTimeField {
  unit: ManualStartTimeUnit;
  label: string;
  inputLabel: string;
  max: number;
}

export interface IManualStartTimeDraft {
  selectedDate: Date | null;
  additions: Record<ManualStartTimeUnit, { isOpen: boolean; value: number }>;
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
  /** Передаёт рабочие минуты серверу ПЗ вместо прибавления календарного времени. */
  useWorkCalendar?: boolean;
}

export interface IManualStartTimeModalEmit {
  (e: 'unmount-close'): void;
  (e: 'unmount-submit', time: Date | null, additionalMinutes?: number): void;
}
