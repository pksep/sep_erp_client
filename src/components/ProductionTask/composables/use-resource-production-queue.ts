import { ref, onBeforeUnmount } from 'vue';
import type {
  ResourceQueueScope,
  ResourceQueueRef,
  ResourceQueueSnapshot,
  ResourceQueueDrag
} from '@pksep/zod-shared';
import useProductionTask from '@/api/production-task';
import { showMessage } from '@/utils';
import type { IResourceProductionQueue } from '../interface/resource-production-queue';

/** Общий клиентский сценарий модалки, переноса и сброса локальной очереди. */
export const useResourceProductionQueue = (
  getScope: () => ResourceQueueScope,
  onChanged: () => Promise<void>
): IResourceProductionQueue => {
  const {
    fetchResourceQueue,
    fetchMoveResourceQueue,
    fetchResetResourceQueue
  } = useProductionTask();
  const snapshot = ref<ResourceQueueSnapshot | null>(null);
  const busy = ref(false);
  let requestId = 0;
  let active = true;

  /** Ответ прежнего пользователя/станка не должен обновить новую открытую страницу. */
  const isCurrentScope = (scope: ResourceQueueScope): boolean => {
    const current = getScope();

    return (
      scope.entityType === current.entityType &&
      scope.resourceId === current.resourceId
    );
  };

  /** Очищает прежние точки до чтения и отбрасывает запоздавший ответ. */
  const load = async (source?: ResourceQueueRef): Promise<void> => {
    const currentRequest = ++requestId;
    snapshot.value = null;
    const scope = getScope();
    const query = { ...scope, ...(source ? { source } : {}) };
    let result = await fetchResourceQueue(query);
    if (active && requestId === currentRequest && isCurrentScope(scope))
      snapshot.value = result;
    for (
      let attempt = 0;
      active &&
      isCurrentScope(scope) &&
      requestId === currentRequest &&
      result.pending &&
      attempt < 120;
      attempt++
    ) {
      await new Promise<void>(resolve => window.setTimeout(resolve, 1000));
      if (!active || !isCurrentScope(scope) || requestId !== currentRequest)
        return;
      result = await fetchResourceQueue(query);
      if (requestId === currentRequest && isCurrentScope(scope))
        snapshot.value = result;
    }
  };

  /** Ждёт фактического завершения пересчёта, сохраняя состояние занятости UI. */
  const settle = async (result: ResourceQueueSnapshot): Promise<void> => {
    const scope: ResourceQueueScope = {
      entityType: result.entityType,
      resourceId: result.resourceId
    };
    for (
      let attempt = 0;
      active && isCurrentScope(scope) && result.pending && attempt < 120;
      attempt++
    ) {
      await new Promise<void>(resolve => window.setTimeout(resolve, 1000));
      if (!active || !isCurrentScope(scope)) return;
      result = await fetchResourceQueue(scope);
    }
    if (!active || !isCurrentScope(scope)) return;
    snapshot.value = result;
    await onChanged();
    showMessage(
      '',
      result.pending
        ? 'Порядок сохранён. Пересчёт ещё выполняется, обновите данные позже.'
        : 'Очередь и даты обновлены',
      result.pending ? 'w' : 's'
    );
  };

  /** Сохраняет точку вставки с ревизией, которую пользователь видел при выборе. */
  const move = async (
    source: ResourceQueueRef,
    after: ResourceQueueRef | null
  ): Promise<void> => {
    const current = snapshot.value;
    if (busy.value || !current || current.pending || !isCurrentScope(current))
      return;
    requestId++;
    busy.value = true;
    try {
      await settle(
        await fetchMoveResourceQueue({
          entityType: current.entityType,
          resourceId: current.resourceId,
          revision: current.revision,
          source,
          after
        })
      );
    } finally {
      busy.value = false;
    }
  };

  /** Преобразует перенос относительно видимой цели в серверную точку вставки. */
  const drag = async (change: ResourceQueueDrag): Promise<void> => {
    if (busy.value) return;
    busy.value = true;
    try {
      const scope = getScope();
      await load(change.source);
      const current = snapshot.value;
      if (!active || !isCurrentScope(scope)) return;
      if (!current || current.pending)
        throw new Error(
          'Пересчёт ещё выполняется. Повторите перенос после обновления.'
        );
      const rows = current.items;
      const targetIndex = rows.findIndex(
        row =>
          row.operationPositionId === change.target.operationPositionId &&
          row.assignmentId === change.target.assignmentId
      );
      if (targetIndex < 0)
        throw new Error('Строка больше не входит в автоматическую очередь');
      const predecessor =
        change.placement === 'after'
          ? rows[targetIndex]
          : rows[targetIndex - 1];
      await settle(
        await fetchMoveResourceQueue({
          ...scope,
          revision: current.revision,
          source: change.source,
          after: predecessor
            ? {
                operationPositionId: predecessor.operationPositionId,
                assignmentId: predecessor.assignmentId
              }
            : null
        })
      );
    } finally {
      busy.value = false;
    }
  };

  /** Массовый сброс сохраняет базовое начало ресурса и не меняет относительные типы. */
  const reset = async (): Promise<void> => {
    if (busy.value) return;
    requestId++;
    busy.value = true;
    try {
      const scope = getScope();
      const current = await fetchResourceQueue(scope);
      if (!active || !isCurrentScope(scope)) return;
      await settle(
        await fetchResetResourceQueue({ ...scope, revision: current.revision })
      );
    } finally {
      busy.value = false;
    }
  };

  onBeforeUnmount((): void => {
    active = false;
    requestId++;
  });

  return { snapshot, busy, load, move, drag, reset };
};
