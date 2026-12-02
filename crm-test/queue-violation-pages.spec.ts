import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { enableAutoUnmount, flushPromises, mount } from '@vue/test-utils';
import { defineComponent, h, reactive, ref } from 'vue';
import type { IGetByOperation } from '@pksep/zod-shared';
import type { IExecutiveTableItemNew } from '@/components/ProductionTask/interface';
import type { IOperationTaskPaginationState } from '@/views/Production/ProductionTask/interface/operation-task-pagination';
import type { IProductionTaskOperationResponse } from '@/api/interface/production-task-operation-response';
import type {
  TaskByEquipmentPosition,
  ITaskByEquipmentResponse
} from '@/views/Production/ProductionTask/interfaces/task-by-equipment-table';
import { useOperationTaskPagination } from '@/views/Production/ProductionTask/extensions/use-operation-task-pagination';
import useTaskByEquipmentTable from '@/views/Production/ProductionTask/extensions/use-task-by-equipment-table';
import QueueViolationNotice from '@/components/ProductionTask/QueueViolationNotice.vue';

const { fetchEquipment, route } = vi.hoisted(() => ({
  fetchEquipment: vi.fn(),
  route: { params: { equipmentId: '5', taskId: 'null' }, query: {} }
}));
vi.mock('vue-router', () => ({
  useRoute: () => route,
  useRouter: () => ({ replace: () => Promise.resolve() })
}));
vi.mock('@/api/production-task', () => ({
  default: () => ({ fetchGetTaskByEquipment: fetchEquipment })
}));
enableAutoUnmount(afterEach);
const originalRequestAnimationFrame = globalThis.requestAnimationFrame;

afterEach((): void => {
  globalThis.requestAnimationFrame = originalRequestAnimationFrame;
});

beforeEach((): void => {
  fetchEquipment.mockReset();
  route.params.equipmentId = '5';
});

describe('equipment queue navigation', (): void => {
  it('loads pages in order until the exact assignment on page three', async (): Promise<void> => {
    const target = { operationPositionId: 101, assignmentId: 12 };
    fetchEquipment.mockImplementation(
      async ({ page }): Promise<ITaskByEquipmentResponse> => ({
        count: 200,
        equipment: {
          id: 5,
          name: 'Станок'
        } as ITaskByEquipmentResponse['equipment'],
        ...(page === 0 ? { queueViolation: target } : {}),
        positions: Array.from(
          { length: 50 },
          (_, index) =>
            ({
              operationPostionsId: page * 50 + index + 1,
              assignmentId: page === 2 && index === 0 ? 12 : null,
              mainEntity: { id: page * 50 + index + 1 },
              mainOperation: null
            }) as TaskByEquipmentPosition
        )
      })
    );
    const table = useTaskByEquipmentTable({
      filters: {
        isShowCbed: false,
        includeAllEntityTypes: true,
        queryStartDateKey: 'start',
        queryEndDateKey: 'end',
        queryReadyStartDateKey: 'readyStart',
        queryReadyEndDateKey: 'readyEnd',
        querySearchKey: 'q'
      }
    });
    await table.reload(5);

    expect(await table.loadUntilQueueViolation()).toEqual(target);
    expect(fetchEquipment.mock.calls.map(([dto]) => dto.page)).toEqual([
      0, 1, 2
    ]);
    expect(table.state.tasks).toHaveLength(150);
    expect(await table.loadUntilQueueViolation()).toEqual(target);
    expect(fetchEquipment).toHaveBeenCalledTimes(3);
    expect(table.state.data.queueViolation).toEqual(target);
    fetchEquipment.mockResolvedValueOnce({
      positions: [],
      count: 0,
      queueViolation: null
    });
    await table.reload(5);
    expect(table.state.data.queueViolation).toBeNull();
  });
});

describe('shared operation pagination', (): void => {
  /** Структура сохраняет реальные флаги скелетона и номер применённой страницы. */
  const createState = (): IOperationTaskPaginationState =>
    reactive({
      data: {},
      positions: [],
      page: 0,
      itemsCount: 0,
      isLoading: false,
      isPaginating: false,
      isScrolling: false
    });

  it.each(['TaskByTOperation', 'TaskByTOperationMetalloworking'])(
    '%s loads to page three and scrolls to the matching share',
    async (): Promise<void> => {
      const target = { operationPositionId: 101, assignmentId: 12 };
      const state = createState();
      const getPage = vi.fn(
        async (page: number): Promise<IProductionTaskOperationResponse> => ({
          count: 200,
          ...(page === 0 ? { queueViolation: target } : {}),
          positions: Array.from(
            { length: 50 },
            (_, index) =>
              ({
                operationPosId: page * 50 + index + 1,
                assignmentId: page === 2 && index === 0 ? 12 : null
              }) as IGetByOperation
          )
        })
      );
      const scroll = vi.fn();
      Object.defineProperty(HTMLElement.prototype, 'scrollIntoView', {
        configurable: true,
        value: scroll
      });
      vi.stubGlobal(
        'requestAnimationFrame',
        (callback: FrameRequestCallback): number => {
          callback(0);
          return 0;
        }
      );
      const container = ref<HTMLDivElement | null>(null);
      const busy = ref(false);
      let pagination: ReturnType<typeof useOperationTaskPagination>;
      const wrapper = mount(
        defineComponent({
          setup() {
            pagination = useOperationTaskPagination({
              state,
              getPage,
              mapPosition: item =>
                ({
                  operationPosId: item.operationPosId,
                  assignmentId: item.assignmentId
                }) as IExecutiveTableItemNew,
              setTotalTime: (): void => {},
              isNavigating: () => busy.value,
              getContext: () => 'operation:1'
            });
            return () =>
              h('div', { ref: container }, [
                h(QueueViolationNotice, {
                  violation: state.data.queueViolation,
                  container: container.value,
                  loadTarget: pagination.loadTarget,
                  'onBusy-change': (value: boolean): void => {
                    busy.value = value;
                  }
                }),
                ...state.positions.map(item =>
                  h('div', {
                    'data-operation-position-id': item.operationPosId,
                    'data-assignment-id': item.assignmentId ?? 'primary'
                  })
                )
              ]);
          }
        })
      );
      await pagination!.reload();
      await flushPromises();
      await wrapper.get('button').trigger('click');
      await flushPromises();

      expect(getPage.mock.calls.map(([page]) => page)).toEqual([0, 1, 2]);
      expect(scroll).toHaveBeenCalledTimes(1);
      expect(
        (scroll.mock.instances[0] as HTMLElement).dataset.operationPositionId
      ).toBe('101');
      expect(
        (scroll.mock.instances[0] as HTMLElement).dataset.assignmentId
      ).toBe('12');
      expect(busy.value).toBe(false);
      expect(state.data.queueViolation).toEqual(target);
      expect(
        (scroll.mock.instances[0] as HTMLElement).classList.contains(
          'queue-violation-target'
        )
      ).toBe(true);
      expect(wrapper.findAll('.queue-violation-target')).toHaveLength(1);
    }
  );

  it('ignores a stale page after filters change and allows retrying a failed page', async (): Promise<void> => {
    const target = { operationPositionId: 2, assignmentId: null };
    const state = createState();
    const getPage = vi.fn().mockResolvedValueOnce({
      count: 2,
      positions: [{ operationPosId: 1 }],
      queueViolation: target
    });
    let pagination: ReturnType<typeof useOperationTaskPagination>;
    mount(
      defineComponent({
        setup() {
          pagination = useOperationTaskPagination({
            state,
            getPage,
            mapPosition: item =>
              ({
                operationPosId: item.operationPosId
              }) as IExecutiveTableItemNew,
            setTotalTime: (): void => {},
            isNavigating: () => false,
            getContext: () => '1'
          });
          return () => h('div');
        }
      })
    );
    await pagination!.reload();
    getPage.mockRejectedValueOnce(new Error('offline'));
    await expect(pagination!.loadTarget()).rejects.toThrow('offline');
    expect(state.page).toBe(0);
    expect(state.isPaginating).toBe(false);

    let resolveOld: (
      value: IProductionTaskOperationResponse
    ) => void = () => {};
    getPage.mockImplementationOnce(
      () =>
        new Promise<IProductionTaskOperationResponse>(resolve => {
          resolveOld = resolve;
        })
    );
    const navigating = pagination!.loadTarget();
    await Promise.resolve();
    getPage.mockResolvedValueOnce({
      positions: [{ operationPosId: 99 }],
      count: 1,
      queueViolation: null
    });
    await pagination!.reload();
    resolveOld({
      positions: [{ operationPosId: 2 } as IGetByOperation],
      count: 2,
      queueViolation: target
    });

    expect(await navigating).toBeNull();
    expect(state.positions.map(item => item.operationPosId)).toEqual([99]);
    expect(state.data.queueViolation).toBeNull();
  });

  it('hides the notice when no violation is returned', (): void => {
    const wrapper = mount(QueueViolationNotice, {
      props: { violation: null, loadTarget: async () => null }
    });
    expect(wrapper.find('button').exists()).toBe(false);
  });

  it('scrolls to a Board row without confusing an operation with the same ID', async (): Promise<void> => {
    const target = { taskId: 50, assignmentId: null };
    const container = ref<HTMLDivElement | null>(null);
    const scroll = vi.fn();
    Object.defineProperty(HTMLElement.prototype, 'scrollIntoView', {
      configurable: true,
      value: scroll
    });
    vi.stubGlobal(
      'requestAnimationFrame',
      (callback: FrameRequestCallback): number => {
        callback(0);
        return 0;
      }
    );
    const wrapper = mount(
      defineComponent({
        setup() {
          return () =>
            h('div', { ref: container }, [
              h(QueueViolationNotice, {
                violation: target,
                container: container.value,
                loadTarget: async () => target
              }),
              h('div', { 'data-row-key': 'production:50:primary' }),
              h('div', { 'data-row-key': 'additional:50' })
            ]);
        }
      })
    );
    await flushPromises();
    await wrapper.get('button').trigger('click');
    await flushPromises();

    expect(scroll).toHaveBeenCalledTimes(1);
    expect((scroll.mock.instances[0] as HTMLElement).dataset.rowKey).toBe(
      'additional:50'
    );
    expect(wrapper.get('[data-row-key="additional:50"]').classes()).toContain(
      'queue-violation-target'
    );
    expect(
      wrapper.get('[data-row-key="production:50:primary"]').classes()
    ).not.toContain('queue-violation-target');
  });
});

describe('queue target highlighting', (): void => {
  beforeEach((): void => {
    vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout'] });
    Object.defineProperty(HTMLElement.prototype, 'scrollIntoView', {
      configurable: true,
      value: vi.fn()
    });
    globalThis.requestAnimationFrame = (
      callback: FrameRequestCallback
    ): number => {
      callback(0);
      return 0;
    };
  });

  afterEach((): void => {
    vi.useRealTimers();
  });

  it('removes the frame after three seconds and preserves existing row classes', async (): Promise<void> => {
    const container = document.createElement('div');
    container.innerHTML =
      '<table><tbody><tr class="existing-selection" data-operation-position-id="1" data-assignment-id="primary"><td>Работа</td></tr></tbody></table>';
    const target = { operationPositionId: 1, assignmentId: null };
    const wrapper = mount(QueueViolationNotice, {
      props: { container, violation: target, loadTarget: async () => target }
    });
    const row = container.querySelector('tr')!;

    await wrapper.get('button').trigger('click');
    await flushPromises();
    expect(row.classList.contains('queue-violation-target')).toBe(true);
    vi.advanceTimersByTime(2999);
    expect(row.classList.contains('queue-violation-target')).toBe(true);
    vi.advanceTimersByTime(1);
    expect(row.classList.contains('queue-violation-target')).toBe(false);
    expect(row.classList.contains('existing-selection')).toBe(true);
  });

  it('starts a new three-second interval on a repeated click', async (): Promise<void> => {
    const container = document.createElement('div');
    container.innerHTML =
      '<table><tbody><tr data-row-key="production:1:primary"><td>Работа</td></tr></tbody></table>';
    const target = { operationPositionId: 1, assignmentId: null };
    const wrapper = mount(QueueViolationNotice, {
      props: { container, violation: target, loadTarget: async () => target }
    });
    const row = container.querySelector('tr')!;
    await wrapper.get('button').trigger('click');
    await flushPromises();
    vi.advanceTimersByTime(2000);
    await wrapper.get('button').trigger('click');
    await flushPromises();
    vi.advanceTimersByTime(1500);
    expect(row.classList.contains('queue-violation-target')).toBe(true);
    vi.advanceTimersByTime(1500);
    expect(row.classList.contains('queue-violation-target')).toBe(false);
  });

  it.each(['change', 'clear', 'unmount'])(
    'cleans up the previous highlight and timer on %s',
    async (action): Promise<void> => {
      const container = document.createElement('div');
      container.innerHTML =
        '<table><tbody><tr data-row-key="production:1:primary"><td>Первая</td></tr><tr data-row-key="additional:1"><td>Задача</td></tr></tbody></table>';
      const target = { operationPositionId: 1, assignmentId: null };
      const wrapper = mount(QueueViolationNotice, {
        props: { container, violation: target, loadTarget: async () => target }
      });
      await wrapper.get('button').trigger('click');
      await flushPromises();
      expect(container.querySelector('.queue-violation-target')).not.toBeNull();

      if (action === 'unmount') wrapper.unmount();
      else if (action === 'clear') await wrapper.setProps({ violation: null });
      else {
        const task = { taskId: 1, assignmentId: null };
        await wrapper.setProps({
          violation: task,
          loadTarget: async () => task
        });
      }
      expect(container.querySelector('.queue-violation-target')).toBeNull();
      expect(vi.getTimerCount()).toBe(0);
    }
  );
});
