import type {
  ResourceQueueDrag,
  ResourceQueueRef,
  ResourceQueueSnapshot,
  ResourceQueueTask
} from '@/api/interface/resource-queue-snapshot';
import { ref, watch, onBeforeUnmount } from 'vue';
import type { ResourceQueueScope } from '@pksep/zod-shared';
import { isClientError } from '@pksep/reqi';

import useProductionTask from '@/api/production-task';
import { showMessage } from '@/utils';
import type { IResourceProductionQueue } from '../interface/resource-production-queue';
import {
  getVisibleQueuePredecessor,
  isSameResourceQueueRef
} from '../utils/resource-queue-order';

/** Общий клиентский сценарий модалки, переноса и сброса локальной очереди. */
export const useResourceProductionQueue = (
  getScope: () => ResourceQueueScope,
  onChanged: () => Promise<void>
): IResourceProductionQueue => {
  const {
    fetchResourceQueue,
    fetchMoveResourceQueue,
    fetchResetResourceQueue,
    fetchFormExecutorQueue,
    fetchMakeResourceWorkAutomatic,
    fetchResourceTaskStart
  } = useProductionTask();
  const snapshot = ref<ResourceQueueSnapshot | null>(null);
  const tasks = ref<ResourceQueueTask[]>([]);
  const workdays = ref<Record<string, number>>({});
  const busy = ref(false);
  const order = ref<ResourceQueueRef[] | null>(null);
  const confirmedOrder = ref<ResourceQueueRef[] | null>(null);
  const displayOrder = ref<ResourceQueueRef[] | null>(null);
  const confirmedRevision = ref<number | null>(null);
  const calculatedStart =
    ref<IResourceProductionQueue['calculatedStart']['value']>(null);
  const queueStartBefore = ref<ResourceQueueRef | null>(null);
  const restoring = ref(false);
  const canReset = ref(false);
  const canForm = ref(false);
  let initialCalculation = Promise.resolve();
  let availabilityRequestId = 0;
  let lastAppliedAvailability = 0;
  let requestId = 0;
  let mutationId = 0;
  let active = true;

  /** Ответ прежнего пользователя/станка не должен обновить новую открытую страницу. */
  const isCurrentScope = (scope: ResourceQueueScope): boolean => {
    const current = getScope();

    return (
      scope.entityType === current.entityType &&
      scope.resourceId === current.resourceId
    );
  };

  /** Запоздавший пересчёт не должен заменить результат более нового переноса. */
  const isCurrentRequest = (
    scope: ResourceQueueScope,
    currentRequest: number
  ): boolean =>
    active && isCurrentScope(scope) && mutationId === currentRequest;

  /** Обновляет кнопки по сохранённому порядку всей очереди, а не видимым строкам. */
  const applyAvailability = (result: ResourceQueueSnapshot): void => {
    queueStartBefore.value = result.queueStartBefore ?? null;
    // Вычисленные слоты после сброса не включают сброс; ручные правки разрешают оба действия.
    canReset.value = !result.pending && result.hasResettableChanges === true;
    canForm.value =
      !result.pending &&
      (result.hasFormableOperations === true ||
        result.hasResettableChanges !== true ||
        result.sourceHasResettableChanges !== false);
  };

  /** Проверяет изменения полной очереди независимо от фильтров и пагинации. */
  const refreshResetAvailability = async (): Promise<void> => {
    const currentRequest = ++availabilityRequestId;
    const currentMutation = mutationId;
    const scope = getScope();

    if (!Number.isInteger(scope.resourceId) || scope.resourceId <= 0) return;

    // Начало фонового чтения не отменяет уже подтверждённый ответ.
    const isCurrent = (): boolean =>
      isCurrentRequest(scope, currentMutation) &&
      currentRequest >= lastAppliedAvailability;

    for (let attempt = 0; isCurrent(); attempt++) {
      const result = await fetchResourceQueue(scope);
      if (!isCurrent()) return;

      lastAppliedAvailability = currentRequest;
      applyAvailability(result);
      // Начало берём из полной пересчитанной очереди без выбранной для переноса строки.
      calculatedStart.value =
        !result.pending && result.items.length && result.queueStart
          ? { time: result.queueStart, delay: result.queueStartDelay }
          : null;
      if (!result.pending || (attempt >= 120 && !restoring.value)) {
        tasks.value = result.tasks ?? [];
        workdays.value = result.dailyWorkMinutes ?? {};
        if (!result.pending) {
          confirmedRevision.value = result.revision;
          displayOrder.value = result.displayOrder ?? null;
          confirmedOrder.value = result.items.map(item => ({
            operationPositionId: item.operationPositionId,
            assignmentId: item.assignmentId,
            taskId: item.taskId
          }));
        }
        return;
      }

      await new Promise<void>(resolve => window.setTimeout(resolve, 1000));
    }
  };

  /** Перечитывает поля страницы после закрытия первой работы или строки линии. */
  const refreshAfterCompletion = async (
    source: ResourceQueueRef
  ): Promise<void> => {
    const first = confirmedOrder.value?.[0];
    const boundary = queueStartBefore.value;
    const closesBoundary = boundary && isSameResourceQueueRef(boundary, source);
    // Отметки распределяются по операции, в том числе между её долями.
    // Уже исчезнувшая работа тоже требует чтения поля: список мог обновиться раньше формы.
    if (
      !closesBoundary &&
      first &&
      first.operationPositionId !== source.operationPositionId &&
      confirmedOrder.value?.some(item => isSameResourceQueueRef(source, item))
    )
      return;

    const completed =
      first?.operationPositionId === source.operationPositionId
        ? first
        : source;
    const scope = getScope();
    const currentMutation = mutationId;
    const isCurrent = (): boolean => isCurrentRequest(scope, currentMutation);

    try {
      // Отметка сохраняется раньше, чем завершается фоновый пересчёт.
      for (let attempt = 0; attempt < 120 && isCurrent(); attempt++) {
        const {
          items,
          pending,
          queueStartBefore: currentBoundary,
          dateReferences
        } = await fetchResourceQueue(scope);
        if (!isCurrent()) return;

        // Связанная операция может отсутствовать в списке автоматических работ.
        const stillWaiting = closesBoundary
          ? currentBoundary &&
            isSameResourceQueueRef(source, currentBoundary) &&
            (dateReferences?.some(ref => isSameResourceQueueRef(source, ref)) ??
              true)
          : items.some(item => isSameResourceQueueRef(completed, item));
        if (!pending && !stillWaiting) {
          await onChanged();

          return;
        }

        if (attempt < 119)
          await new Promise<void>(resolve => window.setTimeout(resolve, 750));
      }

      // При долгом пересчёте не выдаём прежнее начало за обновлённое.
      if (isCurrent())
        showMessage(
          '',
          'Отметка сохранена. Пересчёт очереди ещё не завершён. Обновите данные позже.',
          'w'
        );
    } catch {
      if (isCurrent())
        showMessage(
          '',
          'Отметка сохранена. Обновите страницу для проверки очереди.',
          'w'
        );
    }
  };

  watch(
    [() => getScope().entityType, () => getScope().resourceId],
    (): void => {
      // Персональные даты прежнего исполнителя нельзя применять к следующему.
      tasks.value = [];
      workdays.value = {};
      snapshot.value = null;
      order.value = null;
      confirmedOrder.value = null;
      displayOrder.value = null;
      confirmedRevision.value = null;
      calculatedStart.value = null;
      queueStartBefore.value = null;
      canReset.value = false;
      canForm.value = false;
      requestId++;
      mutationId++;
      const scope = getScope();
      restoring.value = scope.resourceId > 0;
      // Таблица станка может дождаться этого же чтения перед запросом дат.
      initialCalculation = refreshResetAvailability()
        .catch((): void => {
          if (isCurrentScope(scope))
            showMessage('', 'Не удалось проверить доступность сброса', 'e');
        })
        .finally((): void => {
          if (isCurrentScope(scope)) restoring.value = false;
        });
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

  /** Обновляет пересчитанные данные только для последней операции ресурса. */
  const settle = async (
    result: ResourceQueueSnapshot,
    currentRequest = mutationId,
    background = false,
    completedAction?: 'form' | 'reset'
  ): Promise<void> => {
    const scope: ResourceQueueScope = {
      entityType: result.entityType,
      resourceId: result.resourceId
    };
    for (
      let attempt = 0;
      isCurrentRequest(scope, currentRequest) &&
      result.pending &&
      attempt < 120;
      attempt++
    ) {
      await new Promise<void>(resolve => window.setTimeout(resolve, 1000));
      if (!isCurrentRequest(scope, currentRequest)) return;
      result = await fetchResourceQueue(scope);
    }
    if (!isCurrentRequest(scope, currentRequest)) return;
    // Фоновые даты не подменяют точки вставки уже открытого модального окна.
    if (!background) snapshot.value = result;
    tasks.value = result.tasks ?? [];
    workdays.value = result.dailyWorkMinutes ?? {};
    await onChanged();
    if (!isCurrentRequest(scope, currentRequest)) return;

    // Новое чтение страницы могло уже подтвердить более позднюю ревизию.
    if (
      confirmedRevision.value === null ||
      result.revision >= confirmedRevision.value
    ) {
      applyAvailability(result);
      if (!result.pending) {
        confirmedRevision.value = result.revision;
        displayOrder.value = result.displayOrder ?? null;
        // Результат только что выполненного действия известен даже при совпадающих слотах.
        if (completedAction === 'form') {
          canForm.value = result.items.length === 0;
        } else if (completedAction === 'reset') {
          canReset.value = false;
          canForm.value = true;
        }
      }
    }

    // Только полностью обновлённые строки могут заменить показанные перестановки.
    if (!result.pending) order.value = null;
    if (background) return;

    showMessage(
      '',
      result.pending
        ? 'Порядок сохранён. Пересчёт ещё выполняется, обновите данные позже.'
        : 'Очередь и даты обновлены',
      result.pending ? 'w' : 's'
    );
  };

  /** Обновляет даты после подтверждённой записи, пока очередью уже можно пользоваться. */
  const refreshAfterSave = (
    result: ResourceQueueSnapshot,
    currentRequest: number
  ): void => {
    void settle(result, currentRequest, true).catch((): void => {
      if (!isCurrentRequest(result, currentRequest)) return;
      showMessage(
        '',
        'Изменение сохранено, но не удалось обновить даты. Обновите данные очереди.',
        'w'
      );
    });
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
    mutationId++;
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
    if (busy.value || isSameResourceQueueRef(change.source, change.target))
      return;

    const scope = getScope();
    const currentRequest = ++mutationId;
    requestId++;
    const previousOrder = order.value;
    busy.value = true;
    // Порядок меняется синхронно с drop, до первого обращения к серверу.
    order.value =
      change.order ??
      (change.placement === 'after'
        ? [change.target, change.source]
        : [change.source, change.target]);
    snapshot.value = null;

    try {
      // Полная очередь даёт актуальную ревизию и скрытые фильтром точки вставки.
      // Сохранённый порядок доступен и во время фонового пересчёта дат.
      const current = await fetchResourceQueue({
        ...scope,
        source: change.source
      });
      if (!isCurrentRequest(scope, currentRequest)) return;
      snapshot.value = current;
      const rows = current.items;
      const targetIndex = rows.findIndex(row =>
        isSameResourceQueueRef(row, change.target)
      );
      const firstVisible = change.order?.[0];
      const visiblePredecessor =
        targetIndex < 0 && (change.relativeTarget || change.externalTarget)
          ? getVisibleQueuePredecessor(change, rows)
          : undefined;
      let predecessor: ResourceQueueRef | null;

      if (
        change.placement === 'before' &&
        firstVisible &&
        isSameResourceQueueRef(firstVisible, change.source)
      ) {
        // Перенос в самый верх задаёт начало очереди независимо от даты первой строки.
        predecessor = null;
      } else if (targetIndex >= 0) {
        predecessor =
          rows[change.placement === 'after' ? targetIndex : targetIndex - 1] ??
          null;
      } else if (visiblePredecessor !== undefined) {
        predecessor = visiblePredecessor;
      } else {
        if (change.externalTarget) {
          // В единственной видимой работе нет предшественника пользовательской очереди.
          predecessor = current.sourceAfter;
        } else if (!change.relativeTarget)
          throw new Error('Строка больше не входит в автоматическую очередь');
        // Когда в таблице видны только работы со своими датами, место указывает сервер.
        if (!change.externalTarget) {
          const anchor = await fetchResourceQueue({
            ...scope,
            source: change.target
          });
          if (!isCurrentRequest(scope, currentRequest)) return;
          if (anchor.revision !== current.revision)
            throw new Error('Очередь изменилась. Повторите перенос.');
          predecessor = anchor.sourceAfter;
          if (predecessor && isSameResourceQueueRef(predecessor, change.source))
            predecessor = current.sourceAfter;
        }
      }
      const placeInWindow = Boolean(
        change.externalTarget || change.windowTarget
      );
      const result = await fetchMoveResourceQueue({
        ...scope,
        revision: current.revision,
        source: change.source,
        ...(placeInWindow ||
        (scope.entityType === 'ass' && displayOrder.value?.length)
          ? {
              displayTarget: {
                ref: change.windowTarget ?? change.target,
                placement: change.windowTarget ? 'before' : change.placement,
                ...(placeInWindow && change.source.operationPositionId
                  ? {
                      placeInWindow: true as const,
                      equipmentId: change.equipmentId
                    }
                  : {})
              }
            }
          : {}),
        after: predecessor
          ? {
              operationPositionId: predecessor.operationPositionId,
              taskId: predecessor.taskId,
              assignmentId: predecessor.assignmentId
            }
          : null
      });
      if (!isCurrentRequest(scope, currentRequest)) return;
      snapshot.value = result;
      showMessage(
        '',
        result.pending
          ? 'Позиция перемещена. Даты пересчитываются.'
          : 'Позиция перемещена',
        's'
      );

      // Ответ сохранения освобождает перенос; актуальные даты приходят отдельно.
      refreshAfterSave(result, currentRequest);
    } catch (error) {
      // Ошибка сохранения отменяет только последний перенос, сохраняя подтверждённые.
      if (!isCurrentRequest(scope, currentRequest)) return;
      order.value = previousOrder;
      // Перечитываем возможные изменения другого пользователя, не задерживая разблокировку.
      void fetchResourceQueue(scope)
        // Предыдущий успешный перенос может ещё пересчитываться: не заменяем его старыми датами.
        .then(result => settle(result, currentRequest, true))
        .catch((): void => {
          if (!isCurrentRequest(scope, currentRequest)) return;
          showMessage(
            '',
            'Не удалось обновить данные очереди после отмены переноса.',
            'w'
          );
        });
      throw error;
    } finally {
      busy.value = false;
    }
  };

  /** Source ограничивает сброс одной работой; панель страницы передаёт общий сброс. */
  const reset = async (source?: ResourceQueueRef): Promise<void> => {
    if (busy.value) return;
    requestId++;
    const currentRequest = ++mutationId;
    const scope = getScope();
    const previousCanReset = canReset.value;
    const previousCanForm = canForm.value;
    busy.value = true;
    try {
      const current = await fetchResourceQueue(scope);
      if (!isCurrentRequest(scope, currentRequest)) return;
      await settle(
        await fetchResetResourceQueue({
          ...scope,
          revision: current.revision,
          ...(source ? { source } : {})
        }),
        currentRequest,
        false,
        source ? undefined : 'reset'
      );
    } catch (error) {
      // Ошибка не должна оставлять кнопки в промежуточном состоянии пересчёта.
      if (isCurrentRequest(scope, currentRequest)) {
        canReset.value = previousCanReset;
        canForm.value = previousCanForm;
      }

      throw error;
    } finally {
      busy.value = false;
    }
  };

  onBeforeUnmount((): void => {
    active = false;
    requestId++;
    mutationId++;
  });

  return {
    order,
    confirmedOrder,
    displayOrder,
    confirmedRevision,
    calculatedStart,
    queueStartBefore,
    refreshAfterCompletion,
    restoring,
    waitForInitialCalculation: (): Promise<void> => initialCalculation,
    tasks,
    workdays,
    /** Перевод сохраняется сервером до открытия автоматического списка. */
    makeAutomatic: async (source: ResourceQueueRef): Promise<void> => {
      if (busy.value) return;
      requestId++;
      const currentRequest = ++mutationId;
      const scope = getScope();
      busy.value = true;
      try {
        const result = await fetchMakeResourceWorkAutomatic({
          ...scope,
          source
        });
        if (!isCurrentRequest(scope, currentRequest)) return;
        if (!source.taskId) {
          await settle(result, currentRequest);
          return;
        }

        // Назначение уже сохранено. Очередной перенос сам прочитает актуальную ревизию.
        snapshot.value = result;
        tasks.value = result.tasks ?? [];
        showMessage('', 'Задача включена в автоматическую очередь', 's');
        refreshAfterSave(result, currentRequest);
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
      requestId++;
      mutationId++;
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
    canForm,
    /** Использует подтверждённую ревизию и обновляет таблицу после пересчёта. */
    formExecutorQueue: async (): Promise<void> => {
      const revision = confirmedRevision.value;
      if (busy.value || !canForm.value || revision === null) return;
      const scope = getScope();
      const currentRequest = ++mutationId;
      const previousCanReset = canReset.value;
      const previousCanForm = canForm.value;
      requestId++;
      busy.value = true;

      try {
        const result = await fetchFormExecutorQueue({ ...scope, revision });
        if (isCurrentRequest(scope, currentRequest))
          await settle(result, currentRequest, false, 'form');
      } catch (error) {
        // При конфликте показываем новые даты и порядок до следующего нажатия.
        if (
          isCurrentRequest(scope, currentRequest) &&
          isClientError(error) &&
          error.status === 409
        )
          try {
            await onChanged();
          } catch {
            // Сохраняем исходную ошибку ERP, если обновление после конфликта не удалось.
          }

        // Возвращаем доступность до нажатия даже после неудачного обновления строк.
        if (isCurrentRequest(scope, currentRequest)) {
          canReset.value = previousCanReset;
          canForm.value = previousCanForm;
        }

        throw error;
      } finally {
        busy.value = false;
      }
    },
    refreshResetAvailability,
    load,
    move,
    drag,
    reset
  };
};
