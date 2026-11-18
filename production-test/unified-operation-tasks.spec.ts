import { afterEach, describe, expect, it, vi } from 'vitest';
import {
  enableAutoUnmount,
  flushPromises,
  mount,
  shallowMount
} from '@vue/test-utils';
import { createMemoryHistory, createRouter } from 'vue-router';
import { StockOrderType, IzdType } from '@pksep/zod-shared';
import WorkloadTable from '@/components/ProductionTask/Workload/WorkloadTable.vue';
import TaskByTOperation from '@/views/Production/ProductionTask/TaskByTOperation.vue';
import taskRoute from '@/router/routes/multy-use/task-by-toperation';
import oldMetalRoute from '@/router/routes/multy-use/task-by-toperation-metalloworking';

const api = vi.hoisted(() => ({ fetch: vi.fn(), workload: vi.fn() }));
vi.mock('@/api/production-task', () => ({
  default: () => ({ fetchProductionTaskByTOperation: api.fetch })
}));
vi.mock('@/extensions/equipments/use-equipments-filter', async () => {
  const { reactive } = await import('vue');
  return {
    default: () => ({
      state: reactive({ equipmentIds: [], options: [] }),
      loadEquipmentForFilter: vi.fn(),
      paginateEquipment: vi.fn()
    })
  };
});
vi.mock(
  '@/components/ProductionTask/Workload/extension/use-workload-executer-table',
  () => ({
    default: () => ({ state: { items: [] }, fetchWorkload: api.workload })
  })
);
vi.mock('@/extensions/use-tour', () => ({
  useTour: () => ({ startThisTour: vi.fn() })
}));

enableAutoUnmount(afterEach);

/** Создаёт маршруты приложения с совместимой старой ссылкой МО. */
const makeRouter = (): ReturnType<typeof createRouter> =>
  createRouter({
    history: createMemoryHistory(),
    routes: [
      {
        ...taskRoute,
        path: '/production/task-by-toperation',
        name: 'production-task-by-toperation'
      },
      {
        ...oldMetalRoute,
        path: '/production/task-by-toperation-metalloworking',
        name: 'task-by-toperation-metalloworking'
      }
    ]
  });

describe('Общая страница ПЗ по операции', () => {
  it.each([StockOrderType.ass, StockOrderType.metall])(
    'открывает общий список из загрузки %s',
    async (type): Promise<void> => {
      const router = makeRouter();
      const opened = vi.spyOn(window, 'open').mockImplementation(() => null);
      const wrapper = mount(WorkloadTable, {
        props: {
          type,
          items: [
            {
              executer: { id: 7, label: 'Ресурс' },
              days: [],
              operations: [
                {
                  typeOperationId: 45,
                  operationName: 'Листовая резка',
                  isDebt: false
                }
              ]
            }
          ]
        },
        global: {
          plugins: [router],
          renderStubDefaultSlot: true,
          stubs: {
            YTable: {
              template: '<div><slot name="head"/><slot name="body"/></div>'
            },
            YTableRow: { template: '<div><slot/></div>' },
            YTableTd: { template: '<div><slot/></div>' }
          }
        }
      });
      await wrapper
        .get('.workload-table__cells .workload-table__cell_operation')
        .trigger('click');
      expect(opened).toHaveBeenCalledWith(
        '/production/task-by-toperation?tOperationId=45',
        '_blank'
      );
      opened.mockRestore();
    }
  );

  it('перенаправляет старую ссылку МО с сохранением дат, оборудования и ПЗ', async (): Promise<void> => {
    const router = makeRouter();
    await router.push({
      name: 'task-by-toperation-metalloworking',
      query: {
        tOperationId: '45',
        productionOperationType: StockOrderType.metall,
        equipmentIdsFilter: '7',
        productionTaskIds: '100',
        startDate: '2026-10-29'
      }
    });
    expect(router.currentRoute.value.name).toBe(
      'production-task-by-toperation'
    );
    expect(router.currentRoute.value.query).toEqual({
      tOperationId: '45',
      equipmentIdsFilter: '7',
      productionTaskIds: '100',
      startDate: '2026-10-29'
    });
  });

  it('загружает и экспортирует детали, сборки и изделия без фильтра типа производства', async (): Promise<void> => {
    const router = makeRouter();
    await router.push({
      name: 'production-task-by-toperation',
      query: {
        tOperationId: '45',
        productionOperationType: StockOrderType.metall
      }
    });
    api.fetch.mockResolvedValue({
      positions: [IzdType.detal, IzdType.cbed, IzdType.product].map(
        (entityType, index) => ({
          entityType,
          entity: { id: index + 1, name: entityType },
          productionTaskId: index + 1,
          operationPosId: index + 1,
          equipmentIds: [],
          myQuantity: 4,
          remainingByProductionTask: 4,
          metalloworkingTime: 0,
          assembleTime: 0,
          workStartReadinessDelay: -61,
          startTime: null
        })
      ),
      count: 3,
      totalData: {},
      operation: { name: 'Листовая резка' }
    });
    const wrapper = shallowMount(TaskByTOperation, {
      props: { tOperationId: '45' },
      global: {
        plugins: [router],
        renderStubDefaultSlot: true,
        stubs: {
          BasePage: { template: '<div><slot name="title"/><slot/></div>' }
        }
      }
    });
    await flushPromises();
    expect(api.fetch).toHaveBeenLastCalledWith(
      expect.objectContaining({
        operationTypeId: 45,
        productionOperationType: null
      })
    );
    const table = wrapper.findComponent({ name: 'ExecutiveTableNew' });
    expect(table.props('items').map(item => item.type)).toEqual([
      IzdType.detal,
      IzdType.cbed,
      IzdType.product
    ]);
    expect(
      table.props('items').map(item => item.initialAdditionalHours)
    ).toEqual([1.017, 1.017, 1.017]);
    const exportControl = wrapper.findComponent({
      name: 'TableExcelExportControl'
    });
    expect(
      exportControl.props('createRequest')(['name']).filters
        .productionOperationType
    ).toBeNull();

    expect(api.workload).toHaveBeenLastCalledWith(StockOrderType.ass, {
      typeOperationId: 45
    });
    const taskRequestCount = api.fetch.mock.calls.length;
    wrapper.getComponent({ name: 'YSwitch' }).vm.$emit('change', {
      index: 1,
      value: 'По оборудованию'
    });
    await flushPromises();
    expect(api.workload).toHaveBeenLastCalledWith(StockOrderType.metall, {
      typeOperationId: 45
    });
    expect(
      wrapper.findComponent({ name: 'WorkloadExecuterTable' }).props('type')
    ).toBe(StockOrderType.metall);
    expect(api.fetch).toHaveBeenCalledTimes(taskRequestCount);

    // Смена нормы перечитывает выбранное оборудование и строки операции.
    wrapper
      .getComponent({ name: 'WorkloadExecuterTable' })
      .vm.$emit('workday-updated');
    await flushPromises();
    expect(api.workload).toHaveBeenLastCalledWith(StockOrderType.metall, {
      typeOperationId: 45
    });
    expect(api.fetch).toHaveBeenCalledTimes(taskRequestCount + 1);
  });
});
