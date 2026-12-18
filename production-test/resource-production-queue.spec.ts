import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { mount, flushPromises, enableAutoUnmount } from '@vue/test-utils';
import { defineComponent, h, reactive } from 'vue';
import { ClientError } from '@pksep/reqi';
import {
  StockOrderType,
  type ResourceQueueSnapshot,
  type ResourceQueueScope
} from '@pksep/zod-shared';
import { useResourceProductionQueue } from '@/components/ProductionTask/composables/use-resource-production-queue';
import type { IResourceProductionQueue } from '@/components/ProductionTask/interface/resource-production-queue';
import type { IResourceQueueSnapshot } from '@/api/interface/resource-queue-snapshot';
import { parseResourceQueueSnapshot } from '@/api/extensions/parse-resource-queue-snapshot';

const api = vi.hoisted(() => ({
  fetchResourceQueue: vi.fn(),
  fetchMakeResourceWorkAutomatic: vi.fn(),
  fetchMoveResourceQueue: vi.fn(),
  fetchResetResourceQueue: vi.fn(),
  fetchFormExecutorQueue: vi.fn(),
  message: vi.fn()
}));
vi.mock('@/api/production-task', () => ({ default: (): object => api }));
vi.mock('@/utils', () => ({ showMessage: api.message }));
enableAutoUnmount(afterEach);

describe('локальная производственная очередь', (): void => {
  let scope: ResourceQueueScope;
  let queue: IResourceProductionQueue;
  const changed = vi.fn();
  const source = { operationPositionId: 8, assignmentId: null };
  const hidden = { operationPositionId: 3, assignmentId: 31 };
  const target = { operationPositionId: 4, assignmentId: null };

  /** Создаёт полный ответ, включая строку, скрытую фильтром таблицы. */
  const snapshot = (pending = false): IResourceQueueSnapshot => ({
    ...scope,
    revision: 5,
    pending,
    hasResettableChanges: false,
    queueStart: new Date(2026, 10, 16, 8),
    sourceAfter: null,
    items: [hidden, target].map(ref => ({
      ...ref,
      label: 'ПЗ',
      productionTaskId: 1,
      availableStart: new Date(2026, 10, 16, 9)
    }))
  });

  beforeEach(async (): Promise<void> => {
    vi.resetAllMocks();
    scope = reactive({ entityType: StockOrderType.ass, resourceId: 12 });
    changed.mockResolvedValue(undefined);
    api.fetchResourceQueue.mockImplementation(
      async (): Promise<ResourceQueueSnapshot> => snapshot()
    );
    api.fetchMoveResourceQueue.mockImplementation(
      async (): Promise<ResourceQueueSnapshot> => snapshot()
    );
    api.fetchResetResourceQueue.mockImplementation(
      async (): Promise<ResourceQueueSnapshot> => snapshot()
    );
    mount(
      defineComponent({
        setup(): () => ReturnType<typeof h> {
          queue = useResourceProductionQueue(() => ({ ...scope }), changed);
          return (): ReturnType<typeof h> => h('div');
        }
      })
    );
    await flushPromises();
  });

  afterEach((): void => {
    vi.useRealTimers();
  });

  it('при открытии не включает сброс для обычных вычисленных дат', (): void => {
    expect(api.fetchResourceQueue).toHaveBeenCalledWith(scope);
    expect(queue.canReset.value).toBe(false);
  });

  it('обновляет начало после исчезновения закрытой первой работы', async (): Promise<void> => {
    vi.useFakeTimers();
    api.fetchResourceQueue.mockResolvedValueOnce(snapshot());
    api.fetchResourceQueue.mockResolvedValueOnce({
      ...snapshot(),
      items: snapshot().items.slice(1)
    });

    const refreshed = queue.refreshAfterCompletion(hidden);
    await vi.advanceTimersByTimeAsync(0);
    expect(changed).not.toHaveBeenCalled();
    await vi.advanceTimersByTimeAsync(750);
    await refreshed;

    expect(changed).toHaveBeenCalledTimes(1);
  });

  it.each([source, target])(
    'ждёт смены линии после закрытия привязанной операции $operationPositionId',
    async (boundary): Promise<void> => {
      vi.useFakeTimers();
      const before = {
        ...snapshot(),
        queueStartBefore: boundary,
        dateReferences: [{ ...snapshot().items[0], ...boundary }]
      };
      api.fetchResourceQueue.mockResolvedValueOnce(before);
      await queue.refreshResetAvailability();

      api.fetchResourceQueue.mockResolvedValueOnce(before);
      api.fetchResourceQueue.mockResolvedValueOnce({
        ...snapshot(),
        queueStartBefore: { operationPositionId: 5, assignmentId: null },
        items: [snapshot().items[0]]
      });

      const refreshed = queue.refreshAfterCompletion(boundary);
      await vi.advanceTimersByTimeAsync(0);
      expect(changed).not.toHaveBeenCalled();
      await vi.advanceTimersByTimeAsync(750);
      await refreshed;

      expect(changed).toHaveBeenCalledTimes(1);
    }
  );

  it('не ждёт пересчёта начала после закрытия другой работы', async (): Promise<void> => {
    api.fetchResourceQueue.mockClear();
    await queue.refreshAfterCompletion(target);

    expect(api.fetchResourceQueue).not.toHaveBeenCalled();
    expect(changed).not.toHaveBeenCalled();
  });

  it.each([StockOrderType.ass, StockOrderType.metall])(
    'дожидается пересчёта %s дольше шести секунд',
    async (entityType): Promise<void> => {
      scope.entityType = entityType;
      await flushPromises();
      vi.useFakeTimers();
      api.fetchResourceQueue.mockImplementation(
        async (): Promise<ResourceQueueSnapshot> => snapshot(true)
      );

      const refreshed = queue.refreshAfterCompletion(hidden);
      await vi.advanceTimersByTimeAsync(6750);
      expect(changed).not.toHaveBeenCalled();

      api.fetchResourceQueue.mockResolvedValue({
        ...snapshot(),
        items: snapshot().items.slice(1)
      });
      await vi.advanceTimersByTimeAsync(750);
      await refreshed;

      expect(changed).toHaveBeenCalledTimes(1);
    }
  );

  it('перечитывает начало, если список успел убрать первую работу до ответа формы', async (): Promise<void> => {
    api.fetchResourceQueue.mockResolvedValue({
      ...snapshot(),
      items: snapshot().items.slice(1)
    });
    await queue.refreshResetAvailability();
    expect(queue.confirmedOrder.value?.[0]).toEqual(target);

    await queue.refreshAfterCompletion(hidden);

    expect(changed).toHaveBeenCalledTimes(1);
  });

  it('прекращает ожидание отметки после перехода к другому ресурсу', async (): Promise<void> => {
    vi.useFakeTimers();
    const refreshed = queue.refreshAfterCompletion(hidden);
    await vi.advanceTimersByTimeAsync(0);

    scope.resourceId = 99;
    await flushPromises();
    await vi.advanceTimersByTimeAsync(750);
    await refreshed;

    expect(changed).not.toHaveBeenCalled();
    expect(api.message).not.toHaveBeenCalled();
  });

  it('сообщает об истечении ожидания, не перечитывая ещё не готовое начало', async (): Promise<void> => {
    vi.useFakeTimers();
    api.fetchResourceQueue.mockImplementation(
      async (): Promise<ResourceQueueSnapshot> => snapshot(true)
    );

    const refreshed = queue.refreshAfterCompletion(hidden);
    await vi.advanceTimersByTimeAsync(90000);
    await refreshed;

    expect(changed).not.toHaveBeenCalled();
    expect(api.message).toHaveBeenCalledWith(
      '',
      expect.stringContaining('Пересчёт очереди ещё не завершён'),
      'w'
    );
  });

  it.each([StockOrderType.ass, StockOrderType.metall])(
    'восстанавливает кнопки по сохранённому порядку очереди %s',
    async (entityType): Promise<void> => {
      // Начальная загрузка и повторные открытия читают полный снимок без фильтров.
      for (const kind of ['formed', 'reset', 'manual', 'relative'] as const) {
        api.fetchResourceQueue.mockResolvedValueOnce(
          parseResourceQueueSnapshot({
            ...snapshot(),
            entityType,
            resourceId: scope.resourceId + 1,
            hasResettableChanges: kind !== 'reset',
            hasFormableOperations: kind === 'relative',
            sourceHasResettableChanges: kind === 'manual'
          })
        );
        scope.entityType = entityType;
        scope.resourceId++;
        await flushPromises();

        expect(queue.canReset.value).toBe(kind !== 'reset');
        expect(queue.canForm.value).toBe(kind !== 'formed');
      }
    }
  );

  it('обновляет кнопки после формирования и сброса без дополнительного чтения страницы', async (): Promise<void> => {
    // Состояние берём из ответа операции, даже если onChanged не читает очередь.
    api.fetchFormExecutorQueue.mockResolvedValueOnce({
      ...snapshot(),
      revision: 6,
      sourceHasResettableChanges: false,
      hasResettableChanges: true
    });
    const forming = queue.formExecutorQueue();
    expect(queue.busy.value).toBe(true);
    await queue.formExecutorQueue();
    await queue.reset();
    expect(api.fetchFormExecutorQueue).toHaveBeenCalledTimes(1);
    expect(api.fetchResetResourceQueue).not.toHaveBeenCalled();
    await forming;
    expect(queue.busy.value).toBe(false);
    expect(queue.canReset.value).toBe(true);
    expect(queue.canForm.value).toBe(false);

    api.fetchResetResourceQueue.mockResolvedValueOnce({
      ...snapshot(),
      revision: 7,
      sourceHasResettableChanges: false,
      // Вычисленная цепочка после сброса не считается ручным закреплением.
      hasResettableChanges: false
    });
    const resetting = queue.reset();
    expect(queue.busy.value).toBe(true);
    await resetting;
    expect(queue.busy.value).toBe(false);
    expect(queue.canReset.value).toBe(false);
    expect(queue.canForm.value).toBe(true);
  });

  it('после ручного переноса сформированной очереди разрешает оба действия', async (): Promise<void> => {
    api.fetchResourceQueue.mockResolvedValueOnce({
      ...snapshot(),
      sourceHasResettableChanges: false,
      hasResettableChanges: true
    });
    await queue.refreshResetAvailability();
    expect(queue.canForm.value).toBe(false);
    api.fetchMoveResourceQueue.mockResolvedValueOnce({
      ...snapshot(),
      sourceHasResettableChanges: true,
      hasResettableChanges: true
    });
    await queue.load(source);
    await queue.move(source, target);

    expect(queue.canReset.value).toBe(true);
    expect(queue.canForm.value).toBe(true);
  });

  it('при совпадающих данных оставляет оба действия доступными после повторного чтения', async (): Promise<void> => {
    // Для единственной работы в ответе нет достоверного различия между двумя действиями.
    const sameSlots = {
      ...snapshot(),
      items: snapshot().items.slice(0, 1),
      hasResettableChanges: true,
      sourceHasResettableChanges: true
    };
    api.fetchResourceQueue.mockResolvedValue(sameSlots);
    api.fetchFormExecutorQueue.mockResolvedValue(sameSlots);
    api.fetchResetResourceQueue.mockResolvedValue(sameSlots);
    await queue.refreshResetAvailability();
    expect(queue.canReset.value && queue.canForm.value).toBe(true);

    await queue.formExecutorQueue();
    expect(queue.canReset.value).toBe(true);
    expect(queue.canForm.value).toBe(false);
    await queue.refreshResetAvailability();
    expect(queue.canReset.value && queue.canForm.value).toBe(true);

    await queue.reset();
    expect(queue.canReset.value).toBe(false);
    expect(queue.canForm.value).toBe(true);
    await queue.refreshResetAvailability();
    expect(queue.canReset.value && queue.canForm.value).toBe(true);
  });

  it('не заменяет доступность более новой ручной перестановки ответом формирования', async (): Promise<void> => {
    api.fetchFormExecutorQueue.mockResolvedValueOnce({
      ...snapshot(),
      revision: 6,
      hasResettableChanges: true,
      sourceHasResettableChanges: false
    });
    // Пока страница обновляла строки, другой пользователь уже переставил работу.
    api.fetchResourceQueue.mockResolvedValueOnce({
      ...snapshot(),
      revision: 7,
      hasResettableChanges: true,
      sourceHasResettableChanges: true
    });
    changed.mockImplementationOnce(queue.refreshResetAvailability);
    await queue.formExecutorQueue();

    expect(queue.confirmedRevision.value).toBe(7);
    expect(queue.canReset.value && queue.canForm.value).toBe(true);
  });

  it.each(['formed', 'reset', 'manual'] as const)(
    'возвращает кнопки в состояние %s после ошибки действия',
    async (kind): Promise<void> => {
      api.fetchResourceQueue.mockResolvedValueOnce({
        ...snapshot(),
        hasResettableChanges: kind !== 'reset',
        sourceHasResettableChanges: kind === 'manual'
      });
      await queue.refreshResetAvailability();
      const error = new Error('ERP недоступна');
      api.fetchResetResourceQueue.mockRejectedValueOnce(error);
      api.fetchFormExecutorQueue.mockRejectedValueOnce(error);

      const action =
        kind === 'formed' ? queue.reset() : queue.formExecutorQueue();
      expect(queue.busy.value).toBe(true);
      await expect(action).rejects.toBe(error);

      expect(queue.busy.value).toBe(false);
      expect(queue.canReset.value).toBe(kind !== 'reset');
      expect(queue.canForm.value).toBe(kind !== 'formed');
      expect(api.message).not.toHaveBeenCalled();
    }
  );

  it('восстанавливает доступность, если чтение во время пересчёта закончилось ошибкой', async (): Promise<void> => {
    vi.useFakeTimers();
    api.fetchResourceQueue.mockResolvedValueOnce({
      ...snapshot(),
      sourceHasResettableChanges: true,
      hasResettableChanges: true
    });
    await queue.refreshResetAvailability();
    api.fetchFormExecutorQueue.mockResolvedValueOnce({
      ...snapshot(true),
      sourceHasResettableChanges: false,
      hasResettableChanges: true
    });
    const error = new Error('Не удалось прочитать результат пересчёта');
    api.fetchResourceQueue.mockRejectedValueOnce(error);
    const forming = queue.formExecutorQueue();
    const rejected = expect(forming).rejects.toBe(error);
    await vi.advanceTimersByTimeAsync(1000);
    await rejected;

    expect(queue.busy.value).toBe(false);
    expect(queue.canReset.value && queue.canForm.value).toBe(true);
  });

  it('формирует полную очередь одним запросом с показанной ревизией', async (): Promise<void> => {
    api.fetchFormExecutorQueue.mockResolvedValue(snapshot());
    await queue.formExecutorQueue();

    expect(api.fetchFormExecutorQueue).toHaveBeenCalledTimes(1);
    expect(api.fetchFormExecutorQueue).toHaveBeenCalledWith({
      ...scope,
      revision: 5
    });
    expect(api.fetchMoveResourceQueue).not.toHaveBeenCalled();
    expect(changed).toHaveBeenCalledTimes(1);
  });

  it('после конфликта обновляет показанные приоритеты без повторной расстановки', async (): Promise<void> => {
    const conflict = new ClientError(409, 'Очередь изменилась');
    // Перечитывание после конфликта не должно менять кнопки неуспешного действия.
    api.fetchResourceQueue.mockResolvedValueOnce({
      ...snapshot(),
      sourceHasResettableChanges: false,
      hasResettableChanges: true
    });
    changed.mockImplementationOnce(queue.refreshResetAvailability);
    api.fetchFormExecutorQueue.mockRejectedValueOnce(conflict);
    await expect(queue.formExecutorQueue()).rejects.toBe(conflict);

    expect(changed).toHaveBeenCalledTimes(1);
    expect(api.fetchFormExecutorQueue).toHaveBeenCalledTimes(1);
    expect(queue.busy.value).toBe(false);
    expect(queue.canReset.value).toBe(false);
    expect(queue.canForm.value).toBe(true);
  });

  it('учитывает ручные изменения за пределами видимых строк и отключается после сброса', async (): Promise<void> => {
    api.fetchResourceQueue.mockResolvedValueOnce({
      ...snapshot(),
      items: [],
      hasResettableChanges: true
    });
    await queue.refreshResetAvailability();
    expect(queue.canReset.value).toBe(true);

    // Страница перечитывает доступность после успешного изменения очереди.
    changed.mockImplementationOnce(queue.refreshResetAvailability);
    await queue.reset();
    expect(queue.canReset.value).toBe(false);
  });

  it('ожидает завершения пересчёта перед включением сброса', async (): Promise<void> => {
    vi.useFakeTimers();
    api.fetchResourceQueue.mockResolvedValueOnce({
      ...snapshot(),
      hasResettableChanges: true
    });
    await queue.refreshResetAvailability();
    expect(queue.canReset.value && queue.canForm.value).toBe(true);

    api.fetchResourceQueue.mockResolvedValueOnce({
      ...snapshot(true),
      hasResettableChanges: true
    });
    api.fetchResourceQueue.mockResolvedValueOnce({
      ...snapshot(),
      hasResettableChanges: true
    });
    const refresh = queue.refreshResetAvailability();
    await flushPromises();
    expect(queue.canReset.value).toBe(false);
    expect(queue.canForm.value).toBe(false);
    await queue.formExecutorQueue();
    expect(api.fetchFormExecutorQueue).not.toHaveBeenCalled();
    await vi.advanceTimersByTimeAsync(1000);
    await refresh;
    expect(queue.canReset.value).toBe(true);
    expect(queue.canForm.value).toBe(true);
  });

  it('даёт открыть строки станка с готовыми датами после обновления во время пересчёта', async (): Promise<void> => {
    vi.useFakeTimers();
    api.fetchResourceQueue.mockImplementationOnce(async () => snapshot(true));
    scope.entityType = StockOrderType.metall;
    scope.resourceId = 8;
    await flushPromises();
    expect(queue.restoring.value).toBe(true);
    const readRows = vi.fn();
    const opened = queue.waitForInitialCalculation().then(readRows);
    await flushPromises();
    expect(readRows).not.toHaveBeenCalled();
    await vi.advanceTimersByTimeAsync(1000);
    await opened;
    expect(readRows).toHaveBeenCalledTimes(1);
    expect(queue.restoring.value).toBe(false);
    expect(queue.confirmedRevision.value).toBe(5);
  });

  it('сохраняет доступность кнопок при медленном или неудачном фоновом чтении', async (): Promise<void> => {
    api.fetchResourceQueue.mockResolvedValueOnce({
      ...snapshot(),
      hasResettableChanges: true
    });
    await queue.refreshResetAvailability();
    let fail!: (error: Error) => void;
    api.fetchResourceQueue.mockImplementationOnce(
      () =>
        new Promise((_resolve, reject) => {
          fail = reject;
        })
    );

    const refresh = queue.refreshResetAvailability();
    expect(queue.canReset.value && queue.canForm.value).toBe(true);
    fail(new Error('Не удалось прочитать очередь'));
    await expect(refresh).rejects.toThrow();
    expect(queue.canReset.value && queue.canForm.value).toBe(true);
  });

  it('включает кнопки по первому ответу нового исполнителя, даже если начато следующее чтение', async (): Promise<void> => {
    let finishFirst!: (value: IResourceQueueSnapshot) => void;
    let finishNext!: (value: IResourceQueueSnapshot) => void;
    api.fetchResourceQueue
      .mockImplementationOnce(
        () =>
          new Promise(resolve => {
            finishFirst = resolve;
          })
      )
      .mockImplementationOnce(
        () =>
          new Promise(resolve => {
            finishNext = resolve;
          })
      );
    scope.resourceId = 39;
    await flushPromises();
    expect(queue.canForm.value).toBe(false);
    const next = queue.refreshResetAvailability();
    finishFirst({ ...snapshot(), hasResettableChanges: true });
    await flushPromises();
    expect(queue.canReset.value && queue.canForm.value).toBe(true);
    finishNext({ ...snapshot(), revision: 6, hasResettableChanges: false });
    await next;
    expect(queue.confirmedRevision.value).toBe(6);
    expect(queue.canReset.value).toBe(false);
    expect(queue.canForm.value).toBe(true);
  });

  it('игнорирует устаревший ответ, пришедший после актуального для того же исполнителя', async (): Promise<void> => {
    let finish!: (value: IResourceQueueSnapshot) => void;
    api.fetchResourceQueue.mockImplementationOnce(
      () =>
        new Promise(resolve => {
          finish = resolve;
        })
    );
    const old = queue.refreshResetAvailability();
    api.fetchResourceQueue.mockResolvedValueOnce({
      ...snapshot(),
      revision: 6,
      hasResettableChanges: true
    });
    await queue.refreshResetAvailability();
    finish(snapshot(true));
    await old;
    expect(queue.confirmedRevision.value).toBe(6);
    expect(queue.canReset.value && queue.canForm.value).toBe(true);
  });

  it('не применяет запоздавшую доступность прежнего исполнителя', async (): Promise<void> => {
    let finish: (result: IResourceQueueSnapshot) => void;
    api.fetchResourceQueue.mockImplementationOnce(
      (): Promise<IResourceQueueSnapshot> =>
        new Promise(resolve => {
          finish = resolve;
        })
    );
    const old = { ...snapshot(), hasResettableChanges: true };
    const refresh = queue.refreshResetAvailability();
    scope.resourceId = 99;
    await flushPromises();
    finish(old);
    await refresh;
    expect(queue.canReset.value).toBe(false);
  });

  it('вставляет перед видимой строкой после её предшественника из полной очереди', async (): Promise<void> => {
    await queue.drag({ source, target, placement: 'before' });
    expect(api.fetchMoveResourceQueue).toHaveBeenCalledWith({
      ...scope,
      revision: 5,
      source,
      after: hidden
    });
    expect(changed).toHaveBeenCalledOnce();
  });

  it.each([true, false])(
    'ставит задачу доски первой при переносе наверх (сосед со своим расчётом: %s)',
    async relativeTarget => {
      const task = { taskId: 930, assignmentId: null };
      const firstRow = relativeTarget
        ? { operationPositionId: 12, assignmentId: null }
        : target;
      api.fetchResourceQueue.mockResolvedValue({
        ...snapshot(),
        sourceAfter: hidden
      });

      await queue.drag({
        source: task,
        target: firstRow,
        placement: 'before',
        relativeTarget,
        order: [task, firstRow, hidden]
      });

      expect(api.fetchMoveResourceQueue).toHaveBeenCalledWith({
        ...scope,
        revision: 5,
        source: task,
        after: null
      });
    }
  );

  it('сохраняет предшественника при переносе в середину перед строкой со своим расчётом', async (): Promise<void> => {
    const fixed = { operationPositionId: 12, assignmentId: null };
    api.fetchResourceQueue.mockResolvedValue({
      ...snapshot(),
      sourceAfter: target
    });

    await queue.drag({
      source,
      target: fixed,
      placement: 'before',
      relativeTarget: true,
      order: [hidden, source, fixed]
    });

    expect(api.fetchMoveResourceQueue).toHaveBeenCalledWith({
      ...scope,
      revision: 5,
      source,
      after: hidden
    });
  });

  it('ставит задачу на десятую видимую строку при переносе вниз к операции с ручной датой', async (): Promise<void> => {
    const task = { taskId: 930, assignmentId: null };
    const fixed = { operationPositionId: 12, assignmentId: null };
    const automatic = Array.from({ length: 8 }, (_, i) => ({
      operationPositionId: 100 + i,
      assignmentId: null
    }));
    api.fetchResourceQueue.mockResolvedValue({
      ...snapshot(),
      items: automatic,
      sourceAfter: automatic[3]
    });

    await queue.drag({
      source: task,
      target: fixed,
      placement: 'after',
      relativeTarget: true,
      order: [...automatic, fixed, task]
    });

    expect(api.fetchMoveResourceQueue).toHaveBeenCalledWith(
      expect.objectContaining({ source: task, after: automatic[7] })
    );
  });

  it('при переносе вверх учитывает скрытого предшественника следующей доступной строки', async (): Promise<void> => {
    const fixed = { operationPositionId: 12, assignmentId: null };
    const otherAssignment = { ...target, assignmentId: 8 };
    api.fetchResourceQueue.mockResolvedValue({
      ...snapshot(),
      sourceAfter: target
    });

    await queue.drag({
      source,
      target: fixed,
      placement: 'before',
      relativeTarget: true,
      order: [otherAssignment, source, fixed, target]
    });

    expect(api.fetchMoveResourceQueue).toHaveBeenCalledWith(
      expect.objectContaining({ source, after: hidden })
    );
  });

  it('переносит сборку перед ЧПУ-деталью и восстанавливает видимые места после пересчёта', async (): Promise<void> => {
    const foreign = { operationPositionId: 99, assignmentId: 81 };
    const displayOrder = [source, foreign, hidden, target];
    api.fetchMoveResourceQueue.mockResolvedValueOnce({
      ...snapshot(),
      displayOrder
    });
    await queue.drag({
      source,
      target: foreign,
      externalTarget: true,
      placement: 'before',
      order: displayOrder
    });
    await flushPromises();
    expect(api.fetchMoveResourceQueue).toHaveBeenCalledWith({
      ...scope,
      revision: 5,
      source,
      after: null,
      displayTarget: { ref: foreign, placement: 'before' }
    });
    expect(queue.order.value).toBeNull();
    expect(queue.displayOrder.value).toEqual(displayOrder);
    expect(queue.confirmedOrder.value).toEqual([hidden, target]);
    // Полный ответ сохраняет отдельные ссылки на доли, без участия детали в расчёте.
    const queueStartBefore = { ...displayOrder[0], fixedPosition: true };
    const parsed = parseResourceQueueSnapshot({
      ...snapshot(),
      displayOrder,
      queueStartBefore
    });
    expect(parsed.displayOrder).toEqual(displayOrder);
    expect(parsed.queueStartBefore).toEqual(queueStartBefore);
  });

  it('ищет пользовательского предшественника, пропуская несколько деталей оборудования', async (): Promise<void> => {
    const foreign = { operationPositionId: 99, assignmentId: 81 };
    await queue.drag({
      source,
      target: foreign,
      externalTarget: true,
      placement: 'after',
      order: [hidden, foreign, source, target]
    });
    expect(api.fetchResourceQueue).not.toHaveBeenCalledWith({
      ...scope,
      source: foreign
    });
    expect(api.fetchMoveResourceQueue).toHaveBeenCalledWith(
      expect.objectContaining({ source, after: hidden })
    );
  });

  it('использует один контракт для точки вставки из модалки', async (): Promise<void> => {
    await queue.load(source);
    await queue.move(source, target);
    expect(api.fetchMoveResourceQueue).toHaveBeenCalledWith({
      ...scope,
      revision: 5,
      source,
      after: target
    });
  });

  it('не отправляет второй перенос до завершения первого расчёта', async (): Promise<void> => {
    vi.useFakeTimers();
    api.fetchMoveResourceQueue.mockResolvedValueOnce(snapshot(true));
    await queue.load(source);
    const first = queue.move(source, null);
    await flushPromises();
    expect(queue.busy.value).toBe(true);
    await queue.move(source, target);
    expect(api.fetchMoveResourceQueue).toHaveBeenCalledOnce();
    await vi.advanceTimersByTimeAsync(1000);
    await first;
    expect(queue.busy.value).toBe(false);
    expect(changed).toHaveBeenCalledOnce();
  });

  it('снимает блокировку при конфликте и не сообщает об успехе', async (): Promise<void> => {
    await queue.load(source);
    api.fetchMoveResourceQueue.mockRejectedValueOnce(new Error('409'));
    await expect(queue.move(source, target)).rejects.toThrow('409');
    expect(queue.busy.value).toBe(false);
    expect(changed).not.toHaveBeenCalled();
    expect(api.message).not.toHaveBeenCalled();
  });

  it('сбрасывает настройки только выбранного оборудования с актуальной ревизией', async (): Promise<void> => {
    scope = { entityType: StockOrderType.metall, resourceId: 22 };
    await queue.reset();
    expect(api.fetchResetResourceQueue).toHaveBeenCalledWith({
      ...scope,
      revision: 5
    });
  });

  it('не отправляет команду в другой ресурс после смены страницы во время чтения', async (): Promise<void> => {
    const old = snapshot();
    api.fetchResourceQueue.mockImplementationOnce(
      async (): Promise<ResourceQueueSnapshot> => {
        scope = { ...scope, resourceId: 99 };
        return old;
      }
    );
    await queue.drag({ source, target, placement: 'after' });
    expect(queue.snapshot.value).toBeNull();
    expect(api.fetchMoveResourceQueue).not.toHaveBeenCalled();
    expect(changed).not.toHaveBeenCalled();
  });

  it('сразу показывает порядок и блокирует второй перенос ещё во время чтения ревизии', async (): Promise<void> => {
    let finish!: (result: IResourceQueueSnapshot) => void;
    const order = [target, source];
    api.fetchResourceQueue.mockImplementationOnce(
      (): Promise<IResourceQueueSnapshot> =>
        new Promise(resolve => {
          finish = resolve;
        })
    );

    const first = queue.drag({ source, target, placement: 'after', order });
    expect(queue.order.value).toEqual(order);
    expect(queue.busy.value).toBe(true);
    await queue.drag({ source: target, target: source, placement: 'before' });
    expect(api.fetchResourceQueue).toHaveBeenCalledTimes(2);
    expect(api.fetchMoveResourceQueue).not.toHaveBeenCalled();

    finish(snapshot());
    await first;
    await flushPromises();
    expect(queue.busy.value).toBe(false);
    expect(api.fetchMoveResourceQueue).toHaveBeenCalledOnce();
  });

  it('возврат к той же работе не изменяет очередь', async (): Promise<void> => {
    await queue.drag({ source, target: { ...source }, placement: 'after' });
    expect(api.fetchMoveResourceQueue).not.toHaveBeenCalled();
    expect(queue.order.value).toBeNull();
  });

  it('сосед с относительным началом задаёт место без перевода самого соседа', async (): Promise<void> => {
    api.fetchResourceQueue.mockResolvedValueOnce({ ...snapshot(), items: [] });
    api.fetchResourceQueue.mockResolvedValueOnce({
      ...snapshot(),
      sourceAfter: hidden
    });
    await queue.drag({
      source,
      target,
      placement: 'after',
      relativeTarget: true
    });
    expect(api.fetchMoveResourceQueue).toHaveBeenCalledWith(
      expect.objectContaining({ source, after: hidden })
    );
    expect(api.fetchMoveResourceQueue).toHaveBeenCalledTimes(1);
  });

  it('освобождает перенос после ответа сохранения и сообщает успех до завершения пересчёта', async (): Promise<void> => {
    vi.useFakeTimers();
    let finish!: (result: IResourceQueueSnapshot) => void;
    api.fetchMoveResourceQueue.mockImplementationOnce(
      (): Promise<IResourceQueueSnapshot> =>
        new Promise(resolve => {
          finish = resolve;
        })
    );
    const order = [target, source];
    const first = queue.drag({ source, target, placement: 'after', order });
    await flushPromises();
    await queue.drag({ source, target, placement: 'before' });
    expect(api.fetchMoveResourceQueue).toHaveBeenCalledOnce();
    expect(queue.busy.value).toBe(true);

    finish({ ...snapshot(true), revision: 6 });
    await first;
    expect(queue.busy.value).toBe(false);
    expect(queue.order.value).toEqual(order);
    expect(changed).not.toHaveBeenCalled();
    expect(api.message).toHaveBeenCalledOnce();
    expect(api.message).toHaveBeenCalledWith(
      '',
      'Позиция перемещена. Даты пересчитываются.',
      's'
    );

    await vi.advanceTimersByTimeAsync(1000);
    expect(changed).toHaveBeenCalledOnce();
    expect(queue.order.value).toBeNull();
    expect(api.message).toHaveBeenCalledTimes(1);
  });

  it('после сброса разрешает захват задачи сразу после подтверждения автоматического режима', async (): Promise<void> => {
    vi.useFakeTimers();
    const task = { taskId: 949, assignmentId: null };
    const saved = {
      ...snapshot(true),
      revision: 6,
      tasks: [
        { taskId: task.taskId, startTime: null, isManualStartTime: false }
      ]
    };
    let confirm!: (result: typeof saved) => void;
    api.fetchMakeResourceWorkAutomatic.mockReturnValueOnce(
      new Promise<typeof saved>(resolve => {
        confirm = resolve;
      })
    );

    await queue.reset(task);
    changed.mockClear();
    const promoting = queue.makeAutomatic(task);
    expect(queue.busy.value).toBe(true);
    confirm(saved);
    await flushPromises();
    expect(queue.busy.value).toBe(false);
    expect(queue.tasks.value).toEqual(saved.tasks);
    await promoting;

    api.fetchResourceQueue.mockResolvedValueOnce(saved);
    await queue.drag({ source: task, target, placement: 'after' });
    expect(api.fetchMoveResourceQueue).toHaveBeenLastCalledWith({
      ...scope,
      source: task,
      after: target,
      revision: 6
    });
    await vi.advanceTimersByTimeAsync(1000);
    expect(changed).toHaveBeenCalledOnce();
  });

  it('при отказе во включении сохраняет режим задачи и освобождает очередь', async (): Promise<void> => {
    api.fetchMakeResourceWorkAutomatic.mockRejectedValueOnce(
      new Error('Нет доступа')
    );

    await expect(
      queue.makeAutomatic({ taskId: 949, assignmentId: null })
    ).rejects.toThrow('Нет доступа');
    expect(queue.busy.value).toBe(false);
    expect(queue.tasks.value).toEqual([]);
    expect(changed).not.toHaveBeenCalled();
  });

  it('разрешает следующий перенос по сохранённой ревизии, пока даты ещё пересчитываются', async (): Promise<void> => {
    vi.useFakeTimers();
    api.fetchMoveResourceQueue.mockResolvedValueOnce({
      ...snapshot(true),
      revision: 6
    });
    await queue.drag({ source, target, placement: 'after' });
    api.fetchResourceQueue.mockResolvedValueOnce({
      ...snapshot(true),
      revision: 6
    });
    await queue.drag({ source, target, placement: 'before' });

    expect(api.fetchMoveResourceQueue).toHaveBeenLastCalledWith({
      ...scope,
      source,
      after: hidden,
      revision: 6
    });
    expect(api.fetchMoveResourceQueue).toHaveBeenCalledTimes(2);
    expect(queue.busy.value).toBe(false);
    await vi.advanceTimersByTimeAsync(1000);
    expect(changed).toHaveBeenCalledOnce();
  });

  it.each(['preview', 'save'])(
    'при ошибке %s возвращает порядок, освобождает перенос и допускает повтор',
    async stage => {
      const error = new Error('Сеть недоступна');
      if (stage === 'preview')
        api.fetchResourceQueue.mockRejectedValueOnce(error);
      else api.fetchMoveResourceQueue.mockRejectedValueOnce(error);

      await expect(
        queue.drag({
          source,
          target,
          placement: 'after',
          order: [target, source]
        })
      ).rejects.toBe(error);
      expect(queue.order.value).toBeNull();
      expect(queue.busy.value).toBe(false);
      expect(api.message).not.toHaveBeenCalled();

      await queue.drag({ source, target, placement: 'after' });
      expect(queue.busy.value).toBe(false);
      expect(api.message).toHaveBeenCalledWith('', 'Позиция перемещена', 's');
    }
  );

  it('при конфликте следующего переноса возвращается к уже подтверждённому порядку', async (): Promise<void> => {
    vi.useFakeTimers();
    const savedOrder = [target, hidden, source];
    api.fetchMoveResourceQueue.mockResolvedValueOnce(snapshot(true));
    await queue.drag({ source, target, placement: 'after', order: savedOrder });

    let finishRefresh!: () => void;
    changed.mockImplementationOnce(
      (): Promise<void> =>
        new Promise(resolve => {
          finishRefresh = resolve;
        })
    );
    api.fetchMoveResourceQueue.mockRejectedValueOnce(new Error('409'));
    await expect(
      queue.drag({
        source,
        target,
        placement: 'before',
        order: [source, target, hidden]
      })
    ).rejects.toThrow('409');
    expect(queue.order.value).toEqual(savedOrder);
    expect(queue.busy.value).toBe(false);

    finishRefresh();
    await flushPromises();
    await vi.advanceTimersByTimeAsync(1000);
    expect(queue.order.value).toBeNull();
  });

  it('ошибка фонового обновления не отменяет успешное сохранение и не удерживает блокировку', async (): Promise<void> => {
    changed.mockRejectedValueOnce(new Error('Обновление недоступно'));
    const order = [target, source];
    await expect(
      queue.drag({ source, target, placement: 'after', order })
    ).resolves.toBeUndefined();
    await flushPromises();

    expect(queue.busy.value).toBe(false);
    expect(queue.order.value).toEqual(order);
    expect(api.message).toHaveBeenNthCalledWith(
      1,
      '',
      'Позиция перемещена',
      's'
    );
    expect(api.message).toHaveBeenNthCalledWith(
      2,
      '',
      expect.stringContaining('не удалось обновить даты'),
      'w'
    );
  });

  it('запоздавшее обновление не снимает порядок и блокировку нового запроса', async (): Promise<void> => {
    let finishRefresh!: () => void;
    changed.mockImplementationOnce(
      (): Promise<void> =>
        new Promise(resolve => {
          finishRefresh = resolve;
        })
    );
    await queue.drag({
      source,
      target,
      placement: 'after',
      order: [target, source]
    });

    let finishPreview!: (result: IResourceQueueSnapshot) => void;
    api.fetchResourceQueue.mockImplementationOnce(
      (): Promise<IResourceQueueSnapshot> =>
        new Promise(resolve => {
          finishPreview = resolve;
        })
    );
    const order = [source, hidden, target];
    const second = queue.drag({ source, target, placement: 'before', order });
    finishRefresh();
    await flushPromises();
    expect(queue.order.value).toEqual(order);
    expect(queue.busy.value).toBe(true);

    finishPreview(snapshot());
    await second;
    await flushPromises();
    expect(queue.busy.value).toBe(false);
  });

  it('чтение модального окна не отменяет сохранение удерживаемой очереди и уведомление', async (): Promise<void> => {
    let finishSave!: (result: IResourceQueueSnapshot) => void;
    api.fetchMoveResourceQueue.mockImplementationOnce(
      (): Promise<IResourceQueueSnapshot> =>
        new Promise(resolve => {
          finishSave = resolve;
        })
    );
    const saving = queue.drag({ source, target, placement: 'after' });
    await flushPromises();
    await queue.load(hidden);
    expect(queue.busy.value).toBe(true);

    finishSave({ ...snapshot(), revision: 6 });
    await saving;
    await flushPromises();
    expect(queue.busy.value).toBe(false);
    expect(api.message).toHaveBeenCalledWith('', 'Позиция перемещена', 's');
    expect(changed).toHaveBeenCalledOnce();
  });

  it('после ошибки второго переноса ждёт даты первого перед заменой подтверждённого порядка', async (): Promise<void> => {
    vi.useFakeTimers();
    const savedOrder = [target, hidden, source];
    api.fetchMoveResourceQueue.mockResolvedValueOnce(snapshot(true));
    await queue.drag({ source, target, placement: 'after', order: savedOrder });
    api.fetchResourceQueue.mockResolvedValueOnce(snapshot(true));
    api.fetchResourceQueue.mockResolvedValueOnce(snapshot(true));
    api.fetchMoveResourceQueue.mockRejectedValueOnce(new Error('409'));

    await expect(
      queue.drag({ source, target, placement: 'before' })
    ).rejects.toThrow('409');
    expect(queue.busy.value).toBe(false);
    expect(queue.order.value).toEqual(savedOrder);
    expect(changed).not.toHaveBeenCalled();

    await vi.advanceTimersByTimeAsync(1000);
    expect(changed).toHaveBeenCalledOnce();
    expect(queue.order.value).toBeNull();
  });

  it('фоновый пересчёт не подменяет точки вставки модального окна, открытого после переноса', async (): Promise<void> => {
    vi.useFakeTimers();
    api.fetchMoveResourceQueue.mockResolvedValueOnce(snapshot(true));
    await queue.drag({ source, target, placement: 'after' });
    const selected = {
      ...snapshot(),
      sourceAfter: target,
      items: [snapshot().items[1]]
    };
    api.fetchResourceQueue.mockResolvedValueOnce(selected);
    await queue.load(hidden);

    await vi.advanceTimersByTimeAsync(1000);
    expect(changed).toHaveBeenCalledOnce();
    expect(queue.snapshot.value).toEqual(selected);
    expect(queue.busy.value).toBe(false);
  });
});
