import { beforeEach, describe, expect, it, vi } from 'vitest';
import { mount } from '@vue/test-utils';
import { defineComponent } from 'vue';
import Accordion from '@/UI/Accordion/Accordion.vue';
import useTaskByUserTable from '@/views/Production/ProductionTask/extensions/use-task-by-user-table';
import type {
  TaskByUserPosition,
  ITaskByUserResponse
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
const createTable = (): ReturnType<typeof useTaskByUserTable> =>
  useTaskByUserTable({
    filters: {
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
