import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import {
  enableAutoUnmount,
  flushPromises,
  mount,
  type VueWrapper
} from '@vue/test-utils';
import { completedProductionRecalculation } from '@/extensions/use-production-recalculation-notification';
import { defineComponent, h, nextTick, type VNode } from 'vue';
import { createMemoryHistory, createRouter } from 'vue-router';
import { StockOrderType } from '@pksep/zod-shared';
import type useProductionTask from '@/api/production-task';
import type { IWorkloadCalendarResponse } from '@/api/interface/workload-calendar-response.interface';
import useWorkloadExecuterTable from '@/components/ProductionTask/Workload/extension/use-workload-executer-table';
import WorkloadExecuterTable from '@/components/ProductionTask/Workload/WorkloadExecuterTable.vue';
import { WORKLOAD_PAGE_DAYS } from '@/components/ProductionTask/Workload/constants';
import type {
  IUseWorkloadExecuterTable,
  IWorkloadExecuter
} from '@/components/ProductionTask/Workload/interface';

const { fetchWorkload } = vi.hoisted(() => ({
  fetchWorkload:
    vi.fn<ReturnType<typeof useProductionTask>['fetchWorkloadByEntity']>()
}));

vi.mock('@/api/production-task', () => ({
  default: () => ({ fetchWorkloadByEntity: fetchWorkload })
}));

const response: IWorkloadCalendarResponse[] = [
  {
    responsibleInfo: { id: 7, name: 'Ресурс' },
    operationWorkload: [],
    deltaByDate: [],
    workdays: [{ workDate: '2026-11-19', minutes: 480 }]
  }
];

enableAutoUnmount(afterEach);

beforeEach((): void => {
  fetchWorkload.mockReset();
});

/** Соединяет настоящий загрузчик и таблицу тем же состоянием, что и страницы ПЗ. */
const mountWorkload = (
  type = StockOrderType.metall,
  selectedExecuterId?: number
): { model: IUseWorkloadExecuterTable; wrapper: VueWrapper } => {
  let model: IUseWorkloadExecuterTable;
  const wrapper = mount(
    defineComponent({
      setup(): () => VNode {
        model = useWorkloadExecuterTable();
        return (): VNode =>
          h(WorkloadExecuterTable, {
            executers: model.state.items,
            isLoading: model.state.isLoading,
            selectedExecuterId,
            type
          });
      }
    }),
    {
      global: {
        plugins: [
          createRouter({
            history: createMemoryHistory(),
            routes: [{ path: '/', component: { render: (): null => null } }]
          })
        ],
        directives: { permissionDisabled: (): void => {} }
      }
    }
  );

  return { model, wrapper };
};

describe('Первоначальная загрузка мини-таблицы ресурсов', () => {
  it('выделяет открытого сотрудника по ID и обновляет выделение без изменения цветов загрузки', async (): Promise<void> => {
    const executers: IWorkloadExecuter[] = [7, 8].map(id => ({
      executer: { id, label: 'Исполнитель' },
      isDebt: true,
      days: [
        {
          workDate: '2026-11-19',
          normHours: 60,
          deltaTime: 30,
          datesToCheck: []
        }
      ]
    }));
    const wrapper = mount(WorkloadExecuterTable, {
      props: { executers, type: StockOrderType.ass },
      global: {
        plugins: [createRouter({ history: createMemoryHistory(), routes: [] })],
        directives: { permissionDisabled: (): void => {} }
      }
    });
    expect(
      wrapper.findAll('.workload-executer-table__row_selected')
    ).toHaveLength(0);

    await wrapper.setProps({ selectedExecuterId: 8 });
    expect(
      wrapper.findAll('.workload-executer-table__row_selected')
    ).toHaveLength(1);
    const selected = wrapper.get(
      '[data-testid="WorkloadExecuterTable-TableRowExecuter-8"]'
    );
    expect(selected.attributes('aria-current')).toBe('true');
    expect(selected.find('.workload-executer-table__td_green').exists()).toBe(
      true
    );
    expect(selected.find('.workload-executer-table__td_red').exists()).toBe(
      true
    );

    await wrapper.setProps({
      selectedExecuterId: 7,
      executers: [...executers].reverse()
    });
    expect(
      wrapper
        .get('.workload-executer-table__row_selected')
        .attributes('data-testid')
    ).toBe('WorkloadExecuterTable-TableRowExecuter-7');
    expect(
      wrapper
        .get('[data-testid="WorkloadExecuterTable-TableRowExecuter-8"]')
        .attributes('aria-current')
    ).toBeUndefined();
    await wrapper.setProps({ type: StockOrderType.metall });
    expect(
      wrapper.findAll('.workload-executer-table__row_selected')
    ).toHaveLength(0);
  });

  it.each([StockOrderType.ass, StockOrderType.metall])(
    'показывает скелетоны с инициализации до первого ответа %s',
    async (type): Promise<void> => {
      let resolve: (value: IWorkloadCalendarResponse[]) => void;
      fetchWorkload.mockReturnValueOnce(
        new Promise<IWorkloadCalendarResponse[]>(complete => {
          resolve = complete;
        })
      );
      const { model, wrapper } = mountWorkload(type);
      // Первый рендер не должен ждать запуска запроса в родительской странице.
      expect(fetchWorkload).not.toHaveBeenCalled();
      expect(model.state.isLoading).toBe(true);
      expect(
        wrapper.findAll('thead .workload-executer-table__skeleton')
      ).toHaveLength(WORKLOAD_PAGE_DAYS);
      expect(
        wrapper.findAll('tbody .workload-executer-table__skeleton')
      ).toHaveLength(5 * (3 + WORKLOAD_PAGE_DAYS));

      const loading = model.fetchWorkload(type);
      await nextTick();

      expect(model.state.isLoading).toBe(true);
      expect(wrapper.findAll('th')).toHaveLength(3 + WORKLOAD_PAGE_DAYS);
      expect(
        wrapper.findAll('thead .workload-executer-table__skeleton')
      ).toHaveLength(WORKLOAD_PAGE_DAYS);
      expect(wrapper.findAll('tbody tr')).toHaveLength(5);
      expect(
        wrapper.findAll('tbody .workload-executer-table__skeleton')
      ).toHaveLength(5 * (3 + WORKLOAD_PAGE_DAYS));
      expect(wrapper.find('.workload-workday-editor__trigger').exists()).toBe(
        false
      );
      expect(fetchWorkload).toHaveBeenCalledTimes(1);

      resolve(response);
      await loading;
      await nextTick();
      expect(model.state.isLoading).toBe(false);
      expect(wrapper.find('.workload-executer-table__skeleton').exists()).toBe(
        false
      );
      expect(wrapper.findAll('tbody tr')).toHaveLength(1);
      expect(wrapper.find('tbody tr[aria-current]').exists()).toBe(false);
      expect(
        wrapper.find('th.workload-executer-table__th_date').text()
      ).toContain('19.11.2026');
      expect(wrapper.text()).toContain('Ресурс');
    }
  );

  it('выделяет только строку открытого исполнителя после загрузки', async (): Promise<void> => {
    fetchWorkload.mockResolvedValueOnce([
      ...response,
      { ...response[0], responsibleInfo: { id: 39, name: 'Исполнитель' } }
    ]);
    const { model, wrapper } = mountWorkload(StockOrderType.ass, 39);

    await model.fetchWorkload(StockOrderType.ass);
    await nextTick();

    const currentRows = wrapper.findAll('tbody tr[aria-current="true"]');
    expect(currentRows).toHaveLength(1);
    expect(currentRows[0].attributes('data-testid')).toBe(
      'WorkloadExecuterTable-TableRowExecuter-39'
    );
    expect(currentRows[0].classes()).toContain(
      'workload-executer-table__row_selected'
    );
  });

  it('завершает скелетоны при пустом ответе без вымышленных дат и строк', async (): Promise<void> => {
    fetchWorkload.mockResolvedValueOnce([]);
    const { model, wrapper } = mountWorkload();
    await model.fetchWorkload(StockOrderType.metall);
    await nextTick();

    expect(model.state.isLoading).toBe(false);
    expect(wrapper.find('.workload-executer-table__skeleton').exists()).toBe(
      false
    );
    expect(wrapper.findAll('th')).toHaveLength(3);
    expect(wrapper.findAll('tbody tr')).toHaveLength(0);
  });

  it('завершает загрузку при ошибке, сохраняя прежнюю передачу ошибки вызывающему коду', async (): Promise<void> => {
    const error = new Error('Сбой запроса');
    fetchWorkload.mockRejectedValueOnce(error);
    const { model, wrapper } = mountWorkload();
    await expect(model.fetchWorkload(StockOrderType.metall)).rejects.toBe(
      error
    );
    await nextTick();

    expect(model.state.isLoading).toBe(false);
    expect(wrapper.find('.workload-executer-table__skeleton').exists()).toBe(
      false
    );
  });

  it('оставляет загруженные строки на месте при повторном запросе', async (): Promise<void> => {
    fetchWorkload.mockResolvedValueOnce(response);
    const { model, wrapper } = mountWorkload();
    await model.fetchWorkload(StockOrderType.metall);
    await nextTick();
    let resolve: (value: IWorkloadCalendarResponse[]) => void;
    fetchWorkload.mockReturnValueOnce(
      new Promise<IWorkloadCalendarResponse[]>(complete => {
        resolve = complete;
      })
    );
    const loading = model.fetchWorkload(StockOrderType.metall);
    await nextTick();

    expect(model.state.isLoading).toBe(true);
    expect(wrapper.find('.workload-executer-table__skeleton').exists()).toBe(
      false
    );
    expect(wrapper.findAll('tbody tr')).toHaveLength(1);
    expect(wrapper.text()).toContain('Ресурс');
    resolve(response);
    await loading;
  });

  it('не завершает индикацию, пока остаётся другой незавершённый запрос', async (): Promise<void> => {
    let resolveFirst: (value: IWorkloadCalendarResponse[]) => void;
    let resolveSecond: (value: IWorkloadCalendarResponse[]) => void;
    fetchWorkload
      .mockReturnValueOnce(
        new Promise<IWorkloadCalendarResponse[]>(resolve => {
          resolveFirst = resolve;
        })
      )
      .mockReturnValueOnce(
        new Promise<IWorkloadCalendarResponse[]>(resolve => {
          resolveSecond = resolve;
        })
      );
    const { model } = mountWorkload();
    const first = model.fetchWorkload(StockOrderType.metall);
    const second = model.fetchWorkload(StockOrderType.metall);

    resolveFirst([]);
    await first;
    expect(model.state.isLoading).toBe(true);
    resolveSecond([]);
    await second;
    expect(model.state.isLoading).toBe(false);
  });

  it('после пересчёта показывает актуальный статус ёлочки, даже если первый запрос вернулся последним', async (): Promise<void> => {
    let resolveOld: (value: IWorkloadCalendarResponse[]) => void;
    const fresh: IWorkloadCalendarResponse[] = [
      {
        ...response[0],
        workdays: [
          {
            workDate: '2026-11-19',
            minutes: 480,
            chains: [{ start: '10:00', end: '12:00' }]
          }
        ]
      }
    ];
    fetchWorkload
      .mockReturnValueOnce(
        new Promise(resolve => {
          resolveOld = resolve;
        })
      )
      .mockResolvedValueOnce(fresh);
    const { model, wrapper } = mountWorkload();
    const initial = model.fetchWorkload(StockOrderType.metall, {
      equipmentId: 7
    });
    completedProductionRecalculation.value++;
    await flushPromises();
    resolveOld(response);
    await initial;
    await nextTick();
    expect(fetchWorkload).toHaveBeenCalledTimes(2);
    expect(fetchWorkload.mock.calls[1][0].equipmentId).toBe(7);
    const cell = wrapper.get('.workload-day-cell');
    expect(cell.find('.workload-day-cell__missing-chain').exists()).toBe(false);
  });
});
