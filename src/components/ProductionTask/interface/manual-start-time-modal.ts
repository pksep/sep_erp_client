import type { IYModal } from '@/UI/interfaces/interfaces';
import type {
  ResourceQueueRef,
  ResourceQueueSnapshot
} from '@pksep/zod-shared';

export interface IManualStartTimeCalendarChange {
  date: Date | null;
}

export type ManualStartTimeMode = 'automatic' | 'manual';

export type ManualStartTimeUnit = 'hours' | 'minutes';

/** Дата после работы; ключ различает задачи, операции и отдельные доли. */
export interface IManualStartTimeReference {
  key: string;
  label: string;
  availableStart: Date;
}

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
  /** Выбор места в очереди доступен только автоматическим операциям своего ресурса. */
  queueEnabled?: boolean;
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
  /** Включает выбор сохранённой точки только на страницах локальной очереди. */
  queueEnabled?: boolean;
  queueSnapshot?: ResourceQueueSnapshot | null;
  /** Однократный выбор даты не меняет тип расчёта или порядок очереди. */
  referenceEnabled?: boolean;
  referenceOptions?: IManualStartTimeReference[];
  referencePending?: boolean;
  referenceError?: string;
}

export interface IManualStartTimeModalEmit {
  (e: 'unmount-close'): void;
  (e: 'unmount-submit', time: Date | null, additionalMinutes?: number): void;
  (e: 'queue-submit', after: ResourceQueueRef | null): void;
  (e: 'queue-reset'): void;
}
