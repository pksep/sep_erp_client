import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { effectScope } from 'vue';
import type {
  IExecutorBoardTask,
  IExecutorBoardTaskPage
} from '@/views/Production/ProductionTask/interface/executor-board-tasks';

const { api } = vi.hoisted(() => ({
  api: {
    fetchExecutorTasks: vi.fn(),
    fetchDetal: vi.fn(),
    fetchCbed: vi.fn(),
    fetchProduct: vi.fn()
  }
}));
vi.mock('@/api/board', () => ({
  default: (): object => ({ fetchExecutorTasks: api.fetchExecutorTasks })
}));
vi.mock('@/api/detal', () => ({
  default: (): object => ({ fetchGetDetal: api.fetchDetal })
}));
vi.mock('@/api/cbed', () => ({
  default: (): object => ({ fetchById: api.fetchCbed })
}));
vi.mock('@/api/product', () => ({
  default: (): object => ({ fetchById: api.fetchProduct })
}));
vi.mock('@/stores/task-board', () => ({
  useTaskBoardStore: (): object => ({ tasks: [], columns: [] })
}));
vi.mock('@/utils/development-services', () => ({
  IS_BOARD_SERVICE_ENABLED: true
}));

import { useExecutorBoardTasks } from '@/views/Production/ProductionTask/extensions/use-executor-board-tasks';

/** Creates the canonical page without catalog, project or layout dependencies. */
function page(tasks: IExecutorBoardTask[]): IExecutorBoardTaskPage {
  return {
    items: tasks.map(task => ({ task, projectId: 1, projectPrefix: 'P' })),
    offset: tasks.length,
    hasMore: false
  };
}

/** Creates independent task references sharing a catalog entity. */
function task(
  id: number,
  type: 'detal' | 'cbed' | 'product',
  entityId: number,
  name = 'Snapshot'
): IExecutorBoardTask {
  return {
    id,
    title: `Task ${id}`,
    assignees: [],
    linkedEntity: { type, id: entityId, name, designation: 'Old' }
  };
}

beforeEach((): void => {
  vi.useFakeTimers();
  vi.resetAllMocks();
  api.fetchDetal.mockResolvedValue({ designation: 'D', ava_path: 'detal.png' });
  api.fetchCbed.mockResolvedValue({ designation: 'C', ava_path: 'cbed.png' });
  api.fetchProduct.mockResolvedValue({
    designation: 'P',
    ava_path: 'product.png'
  });
});

afterEach((): void => {
  vi.useRealTimers();
});

describe('Executor catalog enrichment during background reads', () => {
  it('keeps the last snapshot, distinct types, independent rows and inaccessible entities', async (): Promise<void> => {
    const rows = [
      task(1, 'detal', 7, 'First'),
      task(2, 'cbed', 7),
      task(3, 'detal', 7, 'Last'),
      task(4, 'product', 7),
      task(5, 'detal', 99, 'Unavailable')
    ];
    api.fetchExecutorTasks.mockResolvedValue({ ok: true, data: page(rows) });
    api.fetchDetal.mockImplementation(async ({ id }): Promise<object> => {
      if (id === 99) throw new Error('Forbidden');
      return { designation: 'D', ava_path: 'detal.png' };
    });
    const scope = effectScope();
    const model = scope.run(useExecutorBoardTasks);
    if (!model) throw new Error('Missing effect scope');

    try {
      await model.reload(47);
      expect(api.fetchDetal).toHaveBeenCalledTimes(2);
      expect(api.fetchCbed).toHaveBeenCalledTimes(1);
      expect(api.fetchProduct).toHaveBeenCalledTimes(1);
      expect(model.state.tasks.map(row => row.id)).toEqual([1, 2, 3, 4, 5]);
      expect(model.state.tasks[0].linkedEntity).toMatchObject({
        name: 'Last',
        designation: 'D'
      });
      expect(model.state.tasks[2].linkedEntity).toEqual(
        model.state.tasks[0].linkedEntity
      );
      expect(model.state.tasks[2].linkedEntity).not.toBe(
        model.state.tasks[0].linkedEntity
      );
      expect(model.state.tasks[1].linkedEntityImage).toBe('cbed.png');
      expect(model.state.tasks[3].linkedEntityImage).toBe('product.png');
      expect(model.state.tasks[4].linkedEntity?.designation).toBe('Old');
      expect(model.state.failed).toBe(false);
    } finally {
      scope.stop();
    }
  });

  it('keeps 20-second visible refreshes, fresh catalog values, in-flight guard and disposal', async (): Promise<void> => {
    api.fetchExecutorTasks.mockResolvedValue({
      ok: true,
      data: page([task(1, 'detal', 7)])
    });
    const scope = effectScope();
    const model = scope.run(useExecutorBoardTasks);
    if (!model) throw new Error('Missing effect scope');

    try {
      await model.reload(47);
      api.fetchDetal.mockResolvedValue({ designation: 'Changed' });
      await vi.advanceTimersByTimeAsync(20000);
      expect(api.fetchExecutorTasks).toHaveBeenCalledTimes(2);
      expect(model.state.tasks[0].linkedEntity?.designation).toBe('Changed');
      const pending = Promise.withResolvers<object>();
      api.fetchExecutorTasks.mockReturnValueOnce(pending.promise);
      await vi.advanceTimersByTimeAsync(20000);
      await vi.advanceTimersByTimeAsync(20000);
      expect(api.fetchExecutorTasks).toHaveBeenCalledTimes(3);
      pending.resolve({ ok: true, data: page([]) });
      await Promise.resolve();
      scope.stop();
      await vi.advanceTimersByTimeAsync(40000);
      expect(api.fetchExecutorTasks).toHaveBeenCalledTimes(3);
    } finally {
      scope.stop();
    }
  });
});
