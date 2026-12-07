import { beforeEach, describe, expect, it, vi } from 'vitest';
import { mount } from '@vue/test-utils';
import { defineComponent, ref } from 'vue';
import type { IExecutiveAdditionalRow } from '@/components/ProductionTask/interface/executive-display-rows';
import type { ResourceQueueRef } from '@/api/interface/resource-queue-snapshot';
import Accordion from '@/UI/Accordion/Accordion.vue';
import useTaskByUserTable from '@/views/Production/ProductionTask/extensions/use-task-by-user-table';
import type {
  TaskByUserPosition,
  ITaskByUserResponse,
  ITaskByUserTableOptions
} from '@/views/Production/ProductionTask/interfaces/task-by-user-table';

const { fetchPage, route } = vi.hoisted(() => ({
  fetchPage: vi.fn(),
  route: { params: { userId: '7', taskId: 'null' }, query: {} }
}));

vi.mock('vue-router', () => ({
  useRoute: () => route,
  useRouter: () => ({ replace: () => Promise.resolve() })
}));
vi.mock('@/api/production-task', () => ({
  default: () => ({ fetchGetTaskByUser: fetchPage })
}));

/** Минимальный ответ с идентичностью операции, достаточный для настоящего mapper. */
const position = (
  id: number,
  assignmentId: number | null = null
): TaskByUserPosition =>
  ({
    operationPositionId: id,
    assignmentId,
    entity: { id },
    mainOperation: null
  }) as TaskByUserPosition;

/** Создаёт таблицу с теми же действиями загрузки, что использует TaskByUser. */
const createTable = (
  options: Partial<ITaskByUserTableOptions> = {},
  boardTasksOnly = false
): ReturnType<typeof useTaskByUserTable> =>
  useTaskByUserTable({
    ...options,
    filters: {
      boardTasksOnly,
      queryReadyStartDateKey: 'readyStart',
      queryReadyEndDateKey: 'readyEnd',
      queryEndDateKey: 'end',
      queryStartDateKey: 'start',
      querySearchKey: 'q'
    }
  });

describe('employee queue navigation', (): void => {
  beforeEach((): void => {
    fetchPage.mockReset();
    route.params.userId = '7';
  });

  it('keeps the employee calendar across pagination and reports the first actual working gap', async (): Promise<void> => {
    const queueCalendar = {
      dailyWorkMinutes: { '2026-12-01': 60, '2026-12-02': 0 }
    };
    const queueRows = [
      {
        operationPositionId: 1,
        assignmentId: null,
        startTime: '2026-12-01T05:00:00Z',
        calculatedCreateTime: '2026-12-01T06:00:00Z'
      },
      {
        operationPositionId: 2,
        assignmentId: null,
        startTime: '2026-12-03T05:00:00Z',
        calculatedCreateTime: '2026-12-03T06:00:00Z'
      },
      {
        operationPositionId: 3,
        assignmentId: 12,
        startTime: '2026-12-03T06:01:00Z',
        calculatedCreateTime: '2026-12-03T07:00:00Z'
      }
    ];
    fetchPage.mockImplementation(
      async ({ page }): Promise<ITaskByUserResponse> => ({
        count: 3,
        positions: [position(page + 1, page === 2 ? 12 : null)],
        ...(page === 0 ? { queueRows, queueCalendar } : {})
      })
    );
    const table = createTable();
    await table.reload(7);

    expect(table.queueViolation.value).toEqual({
      operationPositionId: 3,
      assignmentId: 12
    });
    expect(await table.loadUntilQueueViolation()).toEqual(
      table.queueViolation.value
    );
    expect(fetchPage.mock.calls.map(([dto]) => dto.page)).toEqual([0, 1, 2]);
    expect(table.state.data.queueCalendar).toEqual(queueCalendar);
    expect(table.queueViolation.value).toEqual({
      operationPositionId: 3,
      assignmentId: 12
    });
  });

  it('uses the existing Board calendar for a manually dated task after a short shift and a closed day', async (): Promise<void> => {
    const tasks = ref<IExecutiveAdditionalRow[]>([
      {
        id: 50,
        startTimeValue: '2026-12-01T05:00:00Z',
        endTimeValue: '2026-12-01T06:00:00Z'
      },
      {
        id: 51,
        isManualStartTime: true,
        startTimeValue: '2026-12-03T05:00:00Z',
        endTimeValue: '2026-12-03T06:00:00Z'
      }
    ]);
    fetchPage.mockResolvedValue({ positions: [], count: 0, queueRows: [] });
    const table = createTable(
      {
        getAdditionalQueueRows: () => tasks.value,
        getQueueCalendar: () => ({
          dailyWorkMinutes: { '2026-12-01': 60, '2026-12-02': 0 }
        })
      },
      true
    );
    await table.reload(7);

    expect(table.queueViolation.value).toBeNull();
    tasks.value[1].startTimeValue = '2026-12-03T05:01:00Z';
    expect(table.queueViolation.value).toEqual({
      taskId: 51,
      assignmentId: null
    });
    expect(fetchPage).toHaveBeenCalledTimes(1);
  });

  it('reports the manually dated overlap from the complete table snapshot and resets it with filters', async (): Promise<void> => {
    const queueRows = [
      {
        operationPositionId: 22901,
        assignmentId: null,
        startTime: '2026-11-30T11:25:00Z',
        calculatedCreateTime: '2026-12-01T11:25:00Z'
      },
      {
        operationPositionId: 23959,
        assignmentId: 12,
        startTime: '2026-12-01T06:29:00Z',
        calculatedCreateTime: '2026-12-01T06:49:00Z'
      }
    ];
    fetchPage.mockImplementation(
      async ({ page }): Promise<ITaskByUserResponse> => ({
        count: 2,
        positions: [
          position(page === 0 ? 22901 : 23959, page === 0 ? null : 12)
        ],
        ...(page === 0 ? { queueRows } : {})
      })
    );
    const table = createTable();
    await table.reload(7);
    expect(table.queueViolation.value).toEqual({
      operationPositionId: 23959,
      assignmentId: 12
    });
    expect(await table.loadUntilQueueViolation()).toEqual(
      table.queueViolation.value
    );
    expect(fetchPage.mock.calls.map(([dto]) => dto.page)).toEqual([0, 1]);
    expect(table.state.data.queueRows).toEqual(queueRows);

    fetchPage.mockResolvedValueOnce({
      count: 1,
      positions: [position(22901)],
      queueRows: [queueRows[0]]
    });
    await table.reload(7);
    expect(table.queueViolation.value).toBeNull();
  });

  it('uses only visible Board tasks and detects manually dated tasks without querying production pages', async (): Promise<void> => {
    const tasks = ref<IExecutiveAdditionalRow[]>([
      {
        id: 50,
        startTimeValue: '2026-12-01T05:00:00Z',
        endTimeValue: '2026-12-01T06:00:00Z'
      },
      {
        id: 51,
        isManualStartTime: true,
        startTimeValue: '2026-12-01T05:30:00Z',
        endTimeValue: '2026-12-01T06:30:00Z'
      }
    ]);
    fetchPage.mockResolvedValue({ positions: [], count: 0, queueRows: [] });
    const table = createTable(
      { getAdditionalQueueRows: () => tasks.value },
      true
    );
    await table.reload(7);
    expect(table.queueViolation.value).toEqual({
      taskId: 51,
      assignmentId: null
    });
    expect(await table.loadUntilQueueViolation()).toEqual(
      table.queueViolation.value
    );
    expect(fetchPage).toHaveBeenCalledTimes(1);
    tasks.value = [tasks.value[0]];
    expect(table.queueViolation.value).toBeNull();
  });

  it('interleaves Board tasks with the full table and loads sequentially until a page-three task becomes visible', async (): Promise<void> => {
    const start = Date.parse('2026-12-01T05:00:00Z');
    const date = (minutes: number): Date => new Date(start + minutes * 60000);
    const queueRows = Array.from({ length: 160 }, (_, index) => ({
      operationPositionId: index + 1,
      assignmentId: null,
      startTime: date(index),
      calculatedCreateTime: date(index + 1)
    }));
    const task = {
      id: 50,
      isManualStartTime: true,
      startTimeValue: date(81.5),
      endTimeValue: date(82)
    };
    fetchPage.mockImplementation(
      async ({ page }): Promise<ITaskByUserResponse> => ({
        count: 160,
        positions: Array.from({ length: 40 }, (_, index) => ({
          ...position(page * 40 + index + 1),
          startTime: date(page * 40 + index)
        })),
        ...(page === 0 ? { queueRows } : {})
      })
    );
    const table = createTable({ getAdditionalQueueRows: () => [task] });
    await table.reload(7);
    expect(table.queueViolation.value).toEqual({
      taskId: 50,
      assignmentId: null
    });
    expect(await table.loadUntilQueueViolation()).toEqual(
      table.queueViolation.value
    );
    expect(fetchPage.mock.calls.map(([dto]) => dto.page)).toEqual([0, 1, 2]);
    expect(table.state.positions).toHaveLength(120);
  });

  it('keeps explicit table sorting and confirmed queue order when choosing the first mismatch', async (): Promise<void> => {
    const queueRows = [
      {
        operationPositionId: 1,
        assignmentId: null,
        startTime: '2026-12-01T05:00:00Z',
        calculatedCreateTime: '2026-12-01T06:00:00Z'
      },
      {
        operationPositionId: 2,
        assignmentId: 12,
        startTime: '2026-12-01T06:00:00Z',
        calculatedCreateTime: '2026-12-01T07:00:00Z'
      }
    ];
    fetchPage.mockResolvedValue({ positions: [], count: 0, queueRows });
    const order = ref<ResourceQueueRef[] | null>(null);
    const table = createTable({ getQueueOrder: () => order.value });
    await table.reload(7);
    expect(table.queueViolation.value).toBeNull();
    order.value = [
      { operationPositionId: 2, assignmentId: 12 },
      { operationPositionId: 1, assignmentId: null }
    ];
    expect(table.queueViolation.value).toEqual({
      operationPositionId: 1,
      assignmentId: null
    });
  });

  it('loads page 2 then page 3 and stops at the exact share', async (): Promise<void> => {
    const target = { operationPositionId: 81, assignmentId: 12 };
    let active = 0;
    fetchPage.mockImplementation(
      async ({ page }): Promise<ITaskByUserResponse> => {
        expect(active++).toBe(0);
        await Promise.resolve();
        active--;

        return {
          count: 160,
          ...(page === 0 ? { queueViolation: target } : {}),
          positions: Array.from({ length: 40 }, (_, index) => {
            const id = page * 40 + index + 1;
            return position(id, id === 81 ? 12 : null);
          })
        };
      }
    );
    const table = createTable();
    await table.reload(7);

    expect(fetchPage.mock.calls.map(([dto]) => dto.page)).toEqual([0]);
    expect(await table.loadUntilQueueViolation()).toEqual(target);
    expect(fetchPage.mock.calls.map(([dto]) => dto.page)).toEqual([0, 1, 2]);
    expect(table.state.positions).toHaveLength(120);
    expect(await table.loadUntilQueueViolation()).toEqual(target);
    expect(fetchPage).toHaveBeenCalledTimes(3);
  });

  it('makes no further requests without a violation', async (): Promise<void> => {
    fetchPage.mockResolvedValue({
      positions: [position(1)],
      count: 80,
      queueViolation: null
    });
    const table = createTable();
    await table.reload(7);

    expect(await table.loadUntilQueueViolation()).toBeNull();
    expect(fetchPage).toHaveBeenCalledTimes(1);
  });

  it('shares an in-flight scroll request instead of loading the same page twice', async (): Promise<void> => {
    const target = { operationPositionId: 3, assignmentId: null };
    fetchPage.mockResolvedValueOnce({
      positions: [position(1)],
      count: 3,
      queueViolation: target
    });
    const table = createTable();
    await table.reload(7);

    let resolvePage: (value: ITaskByUserResponse) => void = () => {};
    fetchPage.mockImplementationOnce(
      () =>
        new Promise<ITaskByUserResponse>(resolve => {
          resolvePage = resolve;
        })
    );
    fetchPage.mockResolvedValueOnce({
      positions: [position(3)],
      count: 3,
      queueViolation: target
    });
    const scrollBlock = document.createElement('div');
    scrollBlock.className = 'scroll-wrapper__slot';
    document.body.append(scrollBlock);
    Object.defineProperty(scrollBlock, 'clientHeight', { value: 100 });
    const event = new Event('scroll');
    Object.defineProperty(event, 'target', { value: scrollBlock });
    table.callPagination(event);
    const navigating = table.loadUntilQueueViolation();
    resolvePage({ positions: [position(2)], count: 3, queueViolation: target });

    expect(await navigating).toEqual(target);
    expect(fetchPage.mock.calls.map(([dto]) => dto.page)).toEqual([0, 1, 2]);
    scrollBlock.remove();
  });

  it('allows retrying a failed page and prevents simultaneous clicks', async (): Promise<void> => {
    const target = { operationPositionId: 2, assignmentId: null };
    fetchPage.mockResolvedValueOnce({
      positions: [position(1)],
      count: 2,
      queueViolation: target
    });
    const table = createTable();
    await table.reload(7);
    fetchPage.mockRejectedValueOnce(new Error('offline'));
    await expect(table.loadUntilQueueViolation()).rejects.toThrow('offline');
    expect(table.state.page).toBe(0);
    expect(table.state.isLocatingQueueViolation).toBe(false);

    fetchPage.mockResolvedValueOnce({
      positions: [position(2)],
      count: 2,
      queueViolation: target
    });
    const navigating = table.loadUntilQueueViolation();
    expect(await table.loadUntilQueueViolation()).toBeNull();
    expect(await navigating).toEqual(target);
    expect(fetchPage.mock.calls.map(([dto]) => dto.page)).toEqual([0, 1, 1]);
  });

  it('waits for the old scroll restoration even when the target is already loaded', async (): Promise<void> => {
    const target = { operationPositionId: 1, assignmentId: null };
    fetchPage.mockResolvedValueOnce({
      positions: [position(1)],
      count: 2,
      queueViolation: target
    });
    const table = createTable();
    await table.reload(7);

    let resolvePage: (value: ITaskByUserResponse) => void = () => {};
    fetchPage.mockImplementationOnce(
      () =>
        new Promise<ITaskByUserResponse>(resolve => {
          resolvePage = resolve;
        })
    );
    const scrollBlock = document.createElement('div');
    scrollBlock.className = 'scroll-wrapper__slot';
    document.body.append(scrollBlock);
    Object.defineProperty(scrollBlock, 'clientHeight', { value: 100 });
    scrollBlock.scrollTop = 15;
    const event = new Event('scroll');
    Object.defineProperty(event, 'target', { value: scrollBlock });
    const scrolling = table.callPagination(event);
    let located = false;
    const navigating = table.loadUntilQueueViolation().then(result => {
      located = true;
      return result;
    });
    await Promise.resolve();
    expect(located).toBe(false);
    scrollBlock.scrollTop = 100;
    resolvePage({ positions: [position(2)], count: 2, queueViolation: target });

    expect(await navigating).toEqual(target);
    await scrolling;
    expect(scrollBlock.scrollTop).toBe(15);
    expect(fetchPage).toHaveBeenCalledTimes(2);
    scrollBlock.remove();
  });

  it('cancels old navigation when the executor changes', async (): Promise<void> => {
    const target = { operationPositionId: 2, assignmentId: null };
    fetchPage.mockResolvedValueOnce({
      positions: [position(1)],
      count: 2,
      queueViolation: target
    });
    const table = createTable();
    await table.reload(7);
    let resolvePage: (value: ITaskByUserResponse) => void = () => {};
    fetchPage.mockImplementationOnce(
      () =>
        new Promise<ITaskByUserResponse>(resolve => {
          resolvePage = resolve;
        })
    );
    const navigating = table.loadUntilQueueViolation();
    table.reset();
    route.params.userId = '8';
    resolvePage({ positions: [position(2)], count: 2, queueViolation: target });

    expect(await navigating).toBeNull();
    expect(table.state.positions).toEqual([]);
  });

  it('stops on an empty page instead of fetching indefinitely', async (): Promise<void> => {
    const target = { operationPositionId: 99, assignmentId: null };
    fetchPage.mockResolvedValueOnce({
      positions: [position(1)],
      count: 100,
      queueViolation: target
    });
    fetchPage.mockResolvedValueOnce({
      positions: [],
      count: 100,
      queueViolation: target
    });
    const table = createTable();
    await table.reload(7);

    expect(await table.loadUntilQueueViolation()).toBeNull();
    expect(fetchPage).toHaveBeenCalledTimes(2);
  });
});

describe('common employee queue violation', (): void => {
  beforeEach((): void => {
    fetchPage.mockReset();
    route.params.userId = '7';
  });

  it.each([false, true])(
    'navigates to a Board task without loading production pages, board-only=%s',
    async (boardOnly): Promise<void> => {
      const target = { taskId: 50, assignmentId: null };
      fetchPage.mockResolvedValue({
        positions: [],
        count: 0,
        queueViolation: null,
        queueViolations: [target]
      });
      const table = createTable(
        { getAdditionalQueueRows: () => [{ id: 50 }] },
        boardOnly
      );
      await table.reload(7);

      expect(table.queueViolation.value).toEqual(target);
      expect(await table.loadUntilQueueViolation()).toEqual(target);
      expect(fetchPage).toHaveBeenCalledTimes(1);
    }
  );

  it('selects only visible tasks and reacts to a late Board response without rechecking the server', async (): Promise<void> => {
    const task = { taskId: 50, assignmentId: null };
    const operation = { operationPositionId: 1, assignmentId: null };
    const boardRows = ref<IExecutiveAdditionalRow[]>([]);
    fetchPage.mockResolvedValue({
      positions: [position(1)],
      count: 1,
      queueViolation: operation,
      queueViolations: [task, operation]
    });
    const table = createTable({
      getAdditionalQueueRows: () => boardRows.value
    });
    await table.reload(7);
    expect(table.queueViolation.value).toEqual(operation);

    boardRows.value = [{ id: 50 }];
    expect(table.queueViolation.value).toEqual(task);
    expect(await table.loadUntilQueueViolation()).toEqual(task);
    boardRows.value = [];
    expect(table.queueViolation.value).toEqual(operation);
    expect(fetchPage).toHaveBeenCalledTimes(1);
  });

  it('loads pages in order until the Board row crosses the rendered page boundary', async (): Promise<void> => {
    const target = { taskId: 50, assignmentId: null };
    const order: ResourceQueueRef[] = Array.from(
      { length: 121 },
      (_, index) => ({
        operationPositionId: index + 1,
        assignmentId: null
      })
    );
    order.splice(80, 0, target);
    fetchPage.mockImplementation(
      async ({ page }): Promise<ITaskByUserResponse> => ({
        count: 121,
        positions: Array.from({ length: 40 }, (_, index) =>
          position(page * 40 + index + 1)
        ),
        ...(page === 0
          ? { queueViolations: [target], queueViolation: null }
          : {})
      })
    );
    const table = createTable({
      getAdditionalQueueRows: () => [{ id: 50 }],
      getQueueOrder: () => order
    });
    // Проверяем границу страниц в режиме очереди, независимо от сортировки по умолчанию.
    table.state.sort = [];
    await table.reload(7);

    expect(await table.loadUntilQueueViolation()).toEqual(target);
    expect(fetchPage.mock.calls.map(([dto]) => dto.page)).toEqual([0, 1, 2]);
    expect(table.state.positions).toHaveLength(120);
    expect(table.state.data.queueViolations).toEqual([target]);
  });

  it('does not count already loaded tasks as production pagination progress', async (): Promise<void> => {
    const target = { operationPositionId: 81, assignmentId: null };
    const boardRows = Array.from({ length: 160 }, (_, index) => ({
      id: index + 1
    }));
    const order: ResourceQueueRef[] = [
      ...boardRows.map(row => ({ taskId: row.id, assignmentId: null })),
      ...Array.from({ length: 121 }, (_, index) => ({
        operationPositionId: index + 1,
        assignmentId: null
      }))
    ];
    fetchPage.mockImplementation(
      async ({ page }): Promise<ITaskByUserResponse> => ({
        count: 121,
        positions: Array.from({ length: 40 }, (_, index) =>
          position(page * 40 + index + 1)
        ),
        ...(page === 0
          ? { queueViolations: [target], queueViolation: target }
          : {})
      })
    );
    const table = createTable({
      getAdditionalQueueRows: () => boardRows,
      getQueueOrder: () => order
    });
    await table.reload(7);

    expect(await table.loadUntilQueueViolation()).toEqual(target);
    expect(fetchPage.mock.calls.map(([dto]) => dto.page)).toEqual([0, 1, 2]);
  });
});

describe('first-page queue violation snapshot', (): void => {
  it('keeps the first result through pagination and replaces it on reload', async (): Promise<void> => {
    fetchPage.mockReset();
    const target = { operationPositionId: 3, assignmentId: null };
    fetchPage.mockResolvedValueOnce({
      positions: [position(1)],
      count: 3,
      queueViolation: target
    });
    fetchPage.mockResolvedValueOnce({
      positions: [position(2)],
      count: 3,
      queueViolation: null
    });
    fetchPage.mockResolvedValueOnce({ positions: [position(3)], count: 3 });
    const table = createTable();
    await table.reload(7);

    expect(await table.loadUntilQueueViolation()).toEqual(target);
    expect(table.state.data.queueViolation).toEqual(target);
    expect(fetchPage).toHaveBeenCalledTimes(3);

    fetchPage.mockResolvedValueOnce({
      positions: [position(1)],
      count: 1,
      queueViolation: null
    });
    await table.reload(7);
    expect(table.state.data.queueViolation).toBeNull();
    expect(await table.loadUntilQueueViolation()).toBeNull();
    expect(fetchPage).toHaveBeenCalledTimes(4);
  });
});

describe('Accordion title compatibility', (): void => {
  it('preserves the original title and toggle', async (): Promise<void> => {
    const wrapper = mount(Accordion, {
      props: { title: 'Прежний заголовок', open: true }
    });
    expect(wrapper.get('h3').text()).toBe('Прежний заголовок');
    await wrapper.get('.accordion__summary').trigger('click');
    expect(wrapper.emitted('unmount-toggle')).toEqual([[false]]);
    wrapper.unmount();
  });

  it('allows a title slot button without collapsing the Accordion', async (): Promise<void> => {
    const wrapper = mount(
      defineComponent({
        components: { Accordion },
        template:
          '<Accordion open><template #title><h3>Производственные задания</h3><button @click.stop="clicked++">Порядок ёлочки нарушен</button></template><span class="content">Строки</span></Accordion>',
        data: () => ({ clicked: 0 })
      })
    );
    await wrapper
      .get('button:not(.accordion__summary-button)')
      .trigger('click');
    expect(
      wrapper.findComponent(Accordion).emitted('unmount-toggle')
    ).toBeUndefined();
    expect(wrapper.find('.content').exists()).toBe(true);
    wrapper.unmount();
  });
});
