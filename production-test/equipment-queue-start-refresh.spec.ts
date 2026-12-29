import { afterEach, describe, expect, it, vi } from 'vitest';
import {
  enableAutoUnmount,
  flushPromises,
  shallowMount
} from '@vue/test-utils';
import { createMemoryHistory, createRouter } from 'vue-router';
import { defineComponent, h, ref, type VNode } from 'vue';
import { IzdType, StockOrderType } from '@pksep/zod-shared';
import TaskByEquipment from '@/views/Production/ProductionTask/TaskByEquipment.vue';
import * as elementObservers from '@/utils/observers/shared-element-observers';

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
  vi.restoreAllMocks();
});

it('добавляет строки 51–100, когда последняя строка становится видимой без scroll от YTable', async (): Promise<void> => {
  api.queue.mockResolvedValue({
    entityType: StockOrderType.metall,
    resourceId: 60,
    revision: 1,
    pending: false,
    items: [],
    tasks: []
  });
  api.start.mockResolvedValue(null);
  api.workload.mockResolvedValue([]);
  api.production.mockImplementation(
    async ({ page }): Promise<object> => ({
      positions: Array.from({ length: 50 }, (_, index) => {
        const id = page * 50 + index + 1;

        return {
          operationPostionsId: id,
          productionTaskId: 1280,
          entityType: IzdType.detal,
          operationPosType: StockOrderType.metall,
          mainEntity: { id, name: `Позиция ${id}` }
        };
      }),
      count: 100,
      equipment: { id: 60, name: 'Станок' },
      totalData: { totalRemaining: 100 }
    })
  );
  const observed = new Map<Element, () => void>();
  vi.spyOn(elementObservers, 'observeElementVisibility').mockImplementation(
    (element, notify): (() => void) => {
      observed.set(element, notify);

      return (): void => {
        observed.delete(element);
      };
    }
  );
  const router = createRouter({
    history: createMemoryHistory(),
    routes: [
      {
        path: '/equipment/:equipmentId',
        component: { render: (): null => null }
      }
    ]
  });
  await router.push('/equipment/60');
  const page = shallowMount(TaskByEquipment, {
    props: { equipmentId: '60', taskId: null },
    global: {
      plugins: [router],
      renderStubDefaultSlot: true,
      stubs: {
        BasePage: { template: '<main><slot/></main>' },
        Accordion: {
          template: '<section><slot name="title"/><slot/></section>'
        },
        ExecutiveEquipment: false,
        draggable: false,
        YTableRow: { template: '<tr><slot/></tr>' },
        YTableTd: { template: '<td><slot/></td>' },
        YTable: defineComponent({
          name: 'YTable',
          setup(_props, { slots, expose }): () => VNode {
            const tableRef = ref<HTMLTableElement | null>(null);
            expose({ tableRef });

            return (): VNode =>
              h('table', { ref: tableRef }, slots['body-group']?.());
          }
        })
      }
    }
  });
  await flushPromises();
  /** Возвращает номера позиций в порядке строк, показанных таблицей. */
  const dataRows = (): number[] =>
    page
      .findAll('.executive-table__body > [data-operation-position-id]')
      .map(row => Number(row.attributes('data-operation-position-id')));
  const firstPageRequest = api.production.mock.calls[0][0];
  const lastRow = page.get('[data-operation-position-id="50"]').element;
  expect(dataRows()).toEqual(
    Array.from({ length: 50 }, (_, index) => index + 1)
  );
  expect(api.production).toHaveBeenCalledTimes(1);
  expect(observed.has(lastRow)).toBe(true);

  // Два сигнала до ответа API используют один запрос следующей страницы.
  observed.get(lastRow)?.();
  observed.get(lastRow)?.();
  await flushPromises();

  expect(api.production).toHaveBeenCalledTimes(2);
  expect(api.production).toHaveBeenLastCalledWith({
    ...firstPageRequest,
    page: 1
  });
  expect(dataRows()).toEqual(
    Array.from({ length: 100 }, (_, index) => index + 1)
  );
  expect(page.get('[data-print-summary]').text()).toContain('100');
  expect(observed.size).toBe(0);
});

describe('начало очереди станка после закрытия первой работы', (): void => {
  it.each(['calendar', 'boundary', 'workday'])(
    'обновляет %s без очистки строк и общего лоадера',
    async (action): Promise<void> => {
      const start = '2026-12-14T07:00:00Z';
      api.queue.mockResolvedValue({
        entityType: StockOrderType.metall,
        resourceId: 46,
        revision: 1,
        pending: false,
        queueStart: null,
        sourceAfter: null,
        items: [],
        tasks: []
      });
      api.start.mockResolvedValue({ id: 126, time: start });
      api.saveStart.mockResolvedValue({ id: 126, time: start });
      api.workload.mockResolvedValue([]);
      const response = (name: string): object => ({
        positions: [
          {
            productionItemId: 1,
            productionEntityId: 1,
            productionTaskId: 1045,
            operationPositionId: 24492,
            operationPostionsId: 24492,
            entityType: IzdType.detal,
            operationPosType: StockOrderType.metall,
            entity: { id: 1, name },
            mainEntity: { id: 1, name },
            myQuantity: 1,
            remainingByProductionTask: 1,
            metalloworkingTime: 0,
            assembleTime: 0
          }
        ],
        count: 1,
        equipment: { id: 46, name: 'Станок' },
        totalData: {}
      });
      api.production.mockResolvedValue(response('До обновления'));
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
      const table = page.getComponent({ name: 'ExecutiveEquipment' });
      const instance = table.vm;
      let finish!: (value: object) => void;
      api.production.mockImplementationOnce(
        (): Promise<object> =>
          new Promise(resolve => {
            finish = resolve;
          })
      );
      if (action === 'calendar')
        page
          .getComponent(
            '[data-testid="TaskByEquipment-Content-Automatic-DatePicter"]'
          )
          .vm.$emit('change', new Date(start));
      else if (action === 'boundary')
        table.vm.$emit('queue-start-change', new Date(start));
      else
        page
          .getComponent({ name: 'WorkloadExecuterTable' })
          .vm.$emit('workday-updated');
      await flushPromises();

      expect(table.props('items').map(item => item.name)).toEqual([
        'До обновления'
      ]);
      expect(page.find('[data-testid="TaskByEquipment-Loader"]').exists()).toBe(
        false
      );
      expect(page.getComponent({ name: 'ExecutiveEquipment' }).vm).toBe(
        instance
      );
      finish(response('После обновления'));
      await flushPromises();
      expect(table.props('items').map(item => item.name)).toEqual([
        'После обновления'
      ]);
      expect(page.find('[data-testid="TaskByEquipment-Loader"]').exists()).toBe(
        false
      );
    }
  );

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

    // Перенос линии сохраняет точную границу, не сдвигая прежние даты работ.
    const boundary = new Date('2026-12-29T06:35:36.123Z');
    api.saveStart.mockResolvedValue({ id: 126, time: boundary.toISOString() });
    api.start.mockResolvedValue({ id: 126, time: boundary.toISOString() });
    const table = page.getComponent({ name: 'ExecutiveEquipment' });
    const before = { operationPositionId: 24448, assignmentId: 12 };
    api.queue.mockResolvedValue({ ...snapshot, queueStartBefore: before });
    table.vm.$emit('queue-start-change', boundary, before);
    table.vm.$emit('queue-start-change', boundary, before);
    await flushPromises();
    expect(api.saveStart).toHaveBeenCalledTimes(1);
    expect(api.saveStart).toHaveBeenCalledWith(46, boundary.toISOString(), {
      preserveQueueDates: true,
      queueRevision: 1,
      queueStartBefore: before
    });
    expect(table.props('queueStart')).toEqual(boundary);
    expect(table.props('queueStartBefore')).toEqual(before);
    expect(table.props('queueBusy')).toBe(false);

    // Выбор в календаре по-прежнему переносит общую очередь с точностью до минуты.
    const calendarDate = new Date('2026-12-30T06:35:48Z');
    const minute = new Date('2026-12-30T06:35:00Z');
    api.saveStart.mockResolvedValue({ id: 126, time: minute.toISOString() });
    api.start.mockResolvedValue({ id: 126, time: minute.toISOString() });
    api.queue.mockResolvedValue(snapshot);
    page
      .getComponent(
        '[data-testid="TaskByEquipment-Content-Automatic-DatePicter"]'
      )
      .vm.$emit('change', calendarDate);
    await flushPromises();
    expect(api.saveStart).toHaveBeenLastCalledWith(
      46,
      minute.toISOString(),
      {}
    );
  });
});
