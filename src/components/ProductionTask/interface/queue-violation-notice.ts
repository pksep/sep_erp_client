import type { ResourceQueueRef } from '@/api/interface/resource-queue-snapshot';

/** Идентичность цели и существующие действия таблицы для последовательного поиска. */
export interface IQueueViolationTargetLoader {
  getTarget: () => ResourceQueueRef | null | undefined;
  getRows: () => ResourceQueueRef[];
  getCount: () => number;
  /** Считает только загружаемые ПЗ, независимо от числа уже доступных задач. */
  getLoadedCount?: () => number;
  isCurrent: () => boolean;
  loadNextPage: () => Promise<void>;
  waitForScroll?: () => Promise<void> | null;
}

/** Общая плашка использует штатную загрузку и DOM-контейнер конкретной таблицы. */
export interface IQueueViolationNoticeProps {
  violation?: ResourceQueueRef | null;
  container?: HTMLElement | null;
  disabled?: boolean;
  dataTestid?: string;
  loadTarget: () => Promise<ResourceQueueRef | null>;
  openTable?: () => void;
}

export interface IQueueViolationNoticeEmit {
  (event: 'busy-change', busy: boolean): void;
}
