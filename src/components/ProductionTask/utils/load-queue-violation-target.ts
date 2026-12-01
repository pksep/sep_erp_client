import type { ResourceQueueRef } from '@/api/interface/resource-queue-snapshot';
import type { IQueueViolationTargetLoader } from '../interface/queue-violation-notice';
import { isSameResourceQueueRef } from './resource-queue-order';

/** Догружает страницы до точной доли, прекращая поиск при смене выборки или цели. */
export const loadQueueViolationTarget = async (
  options: IQueueViolationTargetLoader
): Promise<ResourceQueueRef | null> => {
  const target = options.getTarget();
  if (!target) return null;

  /** Свежий ответ может сообщить об исправлении или смещении нарушения. */
  const isCurrentTarget = (): boolean => {
    const current = options.getTarget();

    return (
      options.isCurrent() &&
      Boolean(current && isSameResourceQueueRef(current, target))
    );
  };

  /** Доли одной операции проверяются по самостоятельной идентичности. */
  const hasTarget = (): boolean =>
    options.getRows().some(row => isSameResourceQueueRef(row, target));

  // Обычная прокрутка сначала должна закончить восстановление прежнего положения.
  await options.waitForScroll?.();
  while (
    isCurrentTarget() &&
    !hasTarget() &&
    options.getRows().length < options.getCount()
  ) {
    const length = options.getRows().length;
    await options.loadNextPage();
    // Удалённая позиция или пустая страница не запускают бесконечный поиск.
    if (options.getRows().length <= length) break;
  }

  return isCurrentTarget() && hasTarget() ? target : null;
};
