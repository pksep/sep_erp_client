import { afterEach, describe, expect, it, vi } from 'vitest';
import {
  enableAutoUnmount,
  flushPromises,
  shallowMount
} from '@vue/test-utils';
import { createMemoryHistory, createRouter } from 'vue-router';
import { StockOrderType } from '@pksep/zod-shared';
import TaskByEquipment from '@/views/Production/ProductionTask/TaskByEquipment.vue';

const api = vi.hoisted(() => ({
  queue: vi.fn(),
  production: vi.fn(),
  workload: vi.fn(),
  start: vi.fn(),
  saveStart: vi.fn()
}));

vi.mock('@/api/production-task', () => ({
  default: (): object => ({
    fetchResourceQueue: api.queue,
    fetchGetTaskByEquipment: api.production,
    fetchWorkloadByEntity: api.workload,
    fetchGetStartTimeDetalByEquipmentId: api.start,
    fetchSetStartTimeDetalByEquipmentId: api.saveStart
  })
}));

enableAutoUnmount(afterEach);

afterEach((): void => {
  vi.useRealTimers();
  vi.resetAllMocks();
});

describe('начало очереди станка после закрытия первой работы', (): void => {
  it('показывает 29.12.2026 07:05 после фонового пересчёта, не сохраняя дату повторно', async (): Promise<void> => {
    const source = { operationPositionId: 24447, assignmentId: null };
    const next = { operationPositionId: 24448, assignmentId: null };
    const snapshot = {
      entityType: StockOrderType.metall,
      resourceId: 46,
      revision: 1,
      pending: false,
      queueStart: null,
      sourceAfter: null,
      items: [source, next],
      tasks: []
    };
    api.queue.mockResolvedValue(snapshot);
    api.start.mockResolvedValue({ id: 126, time: '2026-12-28T13:05:00Z' });
    api.workload.mockResolvedValue([]);
    api.production.mockResolvedValue({
      positions: [],
      count: 0,
      equipment: { id: 46, name: 'Станок' },
      totalData: {}
    });
    const router = createRouter({
      history: createMemoryHistory(),
      routes: [
        {
          path: '/equipment/:equipmentId',
          component: { render: (): null => null }
        }
      ]
    });
    await router.push('/equipment/46');
    const page = shallowMount(TaskByEquipment, {
      props: { equipmentId: '46', taskId: null },
      global: {
        plugins: [router],
        renderStubDefaultSlot: true,
        stubs: {
          BasePage: { template: '<main><slot/></main>' },
          Accordion: {
            template: '<section><slot name="title"/><slot/></section>'
          },
          YCalendar: { props: ['setDate'], template: '<div/>' }
        }
      }
    });
    await flushPromises();
    api.start.mockClear();
    vi.useFakeTimers();
    api.queue.mockResolvedValue({ ...snapshot, pending: true });
    page
      .getComponent({ name: 'ExecutiveEquipment' })
      .vm.$emit('queue-operation-completed', source);
    await vi.advanceTimersByTimeAsync(750);
    expect(api.start).not.toHaveBeenCalled();

    api.queue.mockResolvedValue({ ...snapshot, items: [next] });
    api.start.mockResolvedValue({ id: 126, time: '2026-12-29T06:05:00Z' });
    await vi.advanceTimersByTimeAsync(750);
    await flushPromises();
    expect(
      page
        .getComponent(
          '[data-testid="TaskByEquipment-Content-Automatic-DatePicter"]'
        )
        .props('setDate')
    ).toEqual(new Date('2026-12-29T06:05:00Z'));
    expect(api.start).toHaveBeenCalledTimes(1);
    expect(api.saveStart).not.toHaveBeenCalled();
  });
});
