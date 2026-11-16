import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { mount, flushPromises, enableAutoUnmount } from '@vue/test-utils';
import { defineComponent, h } from 'vue';
import {
  StockOrderType,
  type ResourceQueueSnapshot,
  type ResourceQueueScope
} from '@pksep/zod-shared';
import { useResourceProductionQueue } from '@/components/ProductionTask/composables/use-resource-production-queue';
import type { IResourceProductionQueue } from '@/components/ProductionTask/interface/resource-production-queue';

const api = vi.hoisted(() => ({
  fetchResourceQueue: vi.fn(),
  fetchMoveResourceQueue: vi.fn(),
  fetchResetResourceQueue: vi.fn(),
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
  const snapshot = (pending = false): ResourceQueueSnapshot => ({
    ...scope,
    revision: 5,
    pending,
    queueStart: new Date(2026, 10, 16, 8),
    sourceAfter: null,
    items: [hidden, target].map(ref => ({
      ...ref,
      label: 'ПЗ',
      productionTaskId: 1,
      availableStart: new Date(2026, 10, 16, 9)
    }))
  });

  beforeEach((): void => {
    vi.clearAllMocks();
    scope = { entityType: StockOrderType.ass, resourceId: 12 };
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
  });

  afterEach((): void => {
    vi.useRealTimers();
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
});
