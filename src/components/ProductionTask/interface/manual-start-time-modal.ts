import type {
  ResourceQueueItem,
  ResourceQueueRef,
  ResourceQueueSnapshot
} from '@/api/interface/resource-queue-snapshot';
import type { IYModal } from '@/UI/interfaces/interfaces';

export interface IManualStartTimeCalendarChange {
  date: Date | null;
}

export type ManualStartTimeMode = 'automatic' | 'manual';

/** Дата после работы; ключ различает задачи, операции и отдельные доли. */
export interface IManualStartTimeReference
  extends Pick<
    ResourceQueueItem,
    'label' | 'productionDelay' | 'workStartReadinessDelay'
  > {
  key: string;
  availableStart: Date | null;
}

export interface IManualStartTimeDraft {
  selectedDate: Date | null;
  /** Длительность в дробных часах: 1,50 = 1 час 30 минут. */
  additionalHours: number;
}

export interface IManualStartTimeEditorState {
  /** Выбор места в очереди доступен только автоматическим операциям своего ресурса. */
  queueEnabled?: boolean;
  isOpen: boolean;
  operationPositionId: number | null;
  assignmentId: number | null;
  startTime: Date | string | null;
  isManualStartTime: boolean;
  initialAdditionalHours?: number;
}

export interface IManualStartTimeModalProps extends IYModal {
  canMakeAutomatic?: boolean;
  isManualStartTime?: boolean;
  startTime?: Date | string | null;
  /** Начальное смещение в дробных часах, включая отрицательные значения. */
  initialAdditionalHours?: number | null;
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
  (e: 'make-automatic'): void;
  (e: 'unmount-close'): void;
  (e: 'unmount-submit', time: Date | null, additionalMinutes?: number): void;
  (e: 'queue-submit', after: ResourceQueueRef | null): void;
  (e: 'queue-reset'): void;
}
