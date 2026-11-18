import type { IYModal } from '@/UI/interfaces/interfaces';
import type {
  ResourceQueueRef,
  ResourceQueueSnapshot
} from '@pksep/zod-shared';

export interface IManualStartTimeCalendarChange {
  date: Date | null;
}

export type ManualStartTimeMode = 'automatic' | 'manual';

export interface IManualStartTimeDraft {
  selectedDate: Date | null;
  isAdditionOpen: boolean;
  /** Длительность в дробных часах: 1,50 = 1 час 30 минут. */
  additionalHours: number;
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
  /** Включает выбор сохранённой точки только на страницах локальной очереди. */
  queueEnabled?: boolean;
  queueSnapshot?: ResourceQueueSnapshot | null;
}

export interface IManualStartTimeModalEmit {
  (e: 'unmount-close'): void;
  (e: 'unmount-submit', time: Date | null, additionalMinutes?: number): void;
  (e: 'queue-submit', after: ResourceQueueRef | null): void;
  (e: 'queue-reset'): void;
}
