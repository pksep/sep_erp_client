import type {
  ResourceQueueDrag,
  ResourceQueueRef,
  ResourceQueueSnapshot,
  ResourceQueueTask
} from '@/api/interface/resource-queue-snapshot';
import { ref, watch, onBeforeUnmount } from 'vue';
import type { ResourceQueueScope } from '@pksep/zod-shared';

import useProductionTask from '@/api/production-task';
import type { IResourceQueueSnapshot } from '@/api/interface/resource-queue-snapshot';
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
  const { fetchMakeResourceWorkAutomatic, fetchResourceTaskStart } =
    useProductionTask();
  const snapshot = ref<IResourceQueueSnapshot | null>(null);
  const tasks = ref<ResourceQueueTask[]>([]);
  const workdays = ref<Record<string, number>>({});
  const busy = ref(false);
  const canReset = ref(false);
  let availabilityRequestId = 0;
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

  /** Проверяет изменения полной очереди независимо от фильтров и пагинации. */
  const refreshResetAvailability = async (): Promise<void> => {
    // Пока ответ не получен, не предлагаем сброс неизвестного состояния.
    const currentRequest = ++availabilityRequestId;
    const scope = getScope();
    canReset.value = false;

    if (!Number.isInteger(scope.resourceId) || scope.resourceId <= 0) return;

    let result = await fetchResourceQueue(scope);

    // При открытии во время пересчёта дождёмся окончательного состояния очереди.
    for (
      let attempt = 0;
      active &&
      isCurrentScope(scope) &&
      currentRequest === availabilityRequestId &&
      result.pending &&
      attempt < 120;
      attempt++
    ) {
      await new Promise<void>(resolve => window.setTimeout(resolve, 1000));

      if (
        !active ||
        !isCurrentScope(scope) ||
        currentRequest !== availabilityRequestId
      )
        return;

      result = await fetchResourceQueue(scope);
    }

    // Запоздавший ответ прежней страницы не должен включить её кнопку.
    if (
      active &&
      currentRequest === availabilityRequestId &&
      isCurrentScope(scope)
    ) {
      canReset.value = result.hasResettableChanges === true && !result.pending;
      tasks.value = result.tasks ?? [];
      workdays.value = result.dailyWorkMinutes ?? {};
    }
  };

  watch(
    [() => getScope().entityType, () => getScope().resourceId],
    async (): Promise<void> => {
      // Персональные даты прежнего исполнителя нельзя применять к следующему.
      tasks.value = [];
      workdays.value = {};
      snapshot.value = null;
      requestId++;
      try {
        // Новый ресурс всегда проверяем до первого доступного сброса.
        await refreshResetAvailability();
      } catch {
        showMessage('', 'Не удалось проверить доступность сброса', 'e');
      }
    },
    { immediate: true }
  );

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
    tasks.value = result.tasks ?? [];
    workdays.value = result.dailyWorkMinutes ?? {};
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
          row.taskId === change.target.taskId &&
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
                taskId: predecessor.taskId,
                assignmentId: predecessor.assignmentId
              }
            : null
        })
      );
    } finally {
      busy.value = false;
    }
  };

  /** Source ограничивает сброс одной работой; панель страницы передаёт общий сброс. */
  const reset = async (source?: ResourceQueueRef): Promise<void> => {
    if (busy.value) return;
    requestId++;
    busy.value = true;
    try {
      const scope = getScope();
      const current = await fetchResourceQueue(scope);
      if (!active || !isCurrentScope(scope)) return;
      await settle(
        await fetchResetResourceQueue({
          ...scope,
          revision: current.revision,
          ...(source ? { source } : {})
        })
      );
    } finally {
      busy.value = false;
    }
  };

  onBeforeUnmount((): void => {
    active = false;
    requestId++;
  });

  return {
    tasks,
    workdays,
    /** Перевод сохраняется сервером до открытия автоматического списка. */
    makeAutomatic: async (source: ResourceQueueRef): Promise<void> => {
      if (busy.value) return;
      busy.value = true;
      try {
        await settle(
          await fetchMakeResourceWorkAutomatic({ ...getScope(), source })
        );
      } finally {
        busy.value = false;
      }
    },
    /** Ручная дата персональной задачи не меняет общий срок в карточке Board. */
    setTaskStart: async (
      taskId: number,
      time: Date | null,
      additionalMinutes?: number
    ): Promise<void> => {
      if (busy.value) return;
      busy.value = true;
      try {
        await settle(
          await fetchResourceTaskStart({
            ...getScope(),
            taskId,
            time,
            additionalMinutes
          })
        );
      } finally {
        busy.value = false;
      }
    },
    snapshot,
    busy,
    canReset,
    refreshResetAvailability,
    load,
    move,
    drag,
    reset
  };
};
