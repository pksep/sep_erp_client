import { afterEach, describe, expect, it } from 'vitest';
import { enableAutoUnmount, flushPromises, mount } from '@vue/test-utils';
import { StockOrderType, tablesEnumConfig } from '@pksep/zod-shared';
import OperationTable from '@/components/OnlineBoard/OperationTable.vue';
import OperationTableProduction from '@/components/OnlineBoard/OperationTableProduction.vue';
import OperationTableProductionMO from '@/components/OnlineBoard/OperationTableProductionMO.vue';
import MetalloworkingTable from '@/components/Metalloworking/MetalloworkingTable.vue';
import { orderWorkStartColumns } from '@/utils/table/order-work-start-columns';

enableAutoUnmount(afterEach);

describe.each([
  ['Онлайн табло', OperationTable],
  ['Онлайн табло по ПЗ', OperationTableProduction],
  ['МО по комплектации', OperationTableProductionMO],
  ['Металлообработка', MetalloworkingTable]
] as const)('%s: просрочка первой операции', (_name, component) => {
  it('показывает числовую просрочку и обновляет её без подмены значением другой операции', async (): Promise<void> => {
    const item = {
      id: 1,
      idx: 1,
      number: 1,
      productionTaskId: 10,
      dueData: '2026-10-26',
      entity: { id: 42, name: 'Сборка', designation: 'А-42' },
      name: 'Сборка',
      designation: 'А-42',
      workingType: StockOrderType.ass,
      workStartReadinessDelay: -90,
      operations: [{ idx: 2, workStartReadinessDelay: 999 }],
      operationsArr: [],
      workpieceParameters: {}
    };
    const wrapper = mount(component, {
      props: {
        items: [item],
        page: 0,
        searchString: '',
        workingType: StockOrderType.ass,
        totalTime: 0,
        totalTimePerItem: 0,
        totalRemainingTime: 0,
        sortArr: orderWorkStartColumns(
          [
            tablesEnumConfig.workStartReadinessDelay,
            tablesEnumConfig.startTime,
            tablesEnumConfig.calculatedStartTimeDelay
          ],
          column => column
        ),
        selectedColumns: new Set(),
        isLoading: false
      },
      global: {
        renderStubDefaultSlot: true,
        stubs: {
          YTable: {
            template: '<div><slot name="head"/><slot name="body"/></div>'
          },
          YTableRow: { template: '<div><slot/></div>' },
          ActionPopover: true,
          YSearch: true,
          ModalCbed: true,
          ModalDetal: true,
          ModalProduct: true,
          ModalOperationPath: true,
          ModalOperationPathMetaloworking: true,
          ModalOperationByPt: true,
          ModalOneProductionTaskNew: true,
          teleport: true
        }
      }
    });

    await flushPromises();
    // Пустые служебные заголовки выбора строк не входят в блок дат.
    const isOnlineBoard = component !== MetalloworkingTable;
    const timeUnit = isOnlineBoard ? 'чч:мм' : 'ч';

    expect(
      wrapper
        .findAll('th')
        .map(header => header.text())
        .filter(Boolean)
    ).toEqual([
      component === OperationTableProductionMO
        ? 'Начало работ сборки'
        : 'Начало работ',
      `Просрочка готовности начала работ, ${timeUnit}`,
      `Просрочка расчётного начала работ, ${timeUnit}`
    ]);
    expect(wrapper.text()).toContain(
      `Просрочка готовности начала работ, ${timeUnit}`
    );
    const selector =
      '[data-testid$="tdWorkStartReadinessDelay"], [data-testid$="Row0-WorkStartReadinessDelay"]';
    expect(wrapper.get(selector).text()).toBe(
      isOnlineBoard ? '-01:30' : '-1.50'
    );
    expect(wrapper.get(selector).classes()).toContain('color_red');
    for (const [delay, text] of [
      [120, isOnlineBoard ? '02:00' : '2.00'],
      [0, isOnlineBoard ? '00:00' : '0.00'],
      [null, '-']
    ] as const) {
      await wrapper.setProps({
        items: [{ ...item, workStartReadinessDelay: delay }]
      });
      expect(wrapper.get(selector).text()).toBe(text);
      expect(wrapper.get(selector).classes()).not.toContain('color_red');
      expect(wrapper.get(selector).classes().includes('color_green')).toBe(
        delay !== null
      );
    }
  });
});
