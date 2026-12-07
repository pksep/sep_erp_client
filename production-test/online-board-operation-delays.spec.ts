import { afterEach, describe, expect, it } from 'vitest';
import { enableAutoUnmount, flushPromises, mount } from '@vue/test-utils';
import {
  OperationSchema,
  StockOrderType,
  tablesEnumConfig
} from '@pksep/zod-shared';
import OperationTableProduction from '@/components/OnlineBoard/OperationTableProduction.vue';
import type { IOnlineBoardProductionItem } from '@/components/OnlineBoard/interfaces/interface';

enableAutoUnmount(afterEach);

describe('Онлайн-табло по ПЗ: просрочки внутри карточек операций', (): void => {
  it('показывает просрочки своей позиции ПЗ и обновляет их из нового ответа', async (): Promise<void> => {
    const operation = {
      ...OperationSchema.parse({
        id: 3,
        idx: 1,
        name: 1,
        full_name: 'Сверление',
        tech_process_id: 7,
        mainTime: 60
      }),
      startTime: '2026-11-09T06:30:00Z',
      calculateNeedsTime: '2026-11-09T07:30:00Z',
      countCreated: 0,
      workStartReadinessDelay: -30,
      calculatedStartTimeDelay: -30,
      productionDelay: -30
    };
    const first: IOnlineBoardProductionItem = {
      id: 42,
      idx: 1,
      number: 1,
      productionTaskId: 10,
      dueData: '2026-11-09',
      entity: { id: 7, name: 'Деталь', designation: 'Д-7' },
      workingType: StockOrderType.metall,
      actualCountByProduction: 1,
      // Сводные значения намеренно отличаются от просрочек операции.
      workStartReadinessDelay: 600,
      calculatedStartTimeDelay: 1200,
      productionDelay: 1800,
      operations: [operation]
    };
    const second: IOnlineBoardProductionItem = {
      ...first,
      id: 43,
      productionTaskId: 11,
      operations: [
        {
          ...operation,
          workStartReadinessDelay: 60,
          calculatedStartTimeDelay: -120,
          productionDelay: 0
        }
      ]
    };
    const wrapper = mount(OperationTableProduction, {
      props: {
        items: [first, second],
        page: 0,
        searchString: '',
        workingType: StockOrderType.metall,
        totalTime: 0,
        totalTimePerItem: 0,
        totalRemainingTime: 0,
        sortArr: [
          tablesEnumConfig.workStartReadinessDelay,
          tablesEnumConfig.calculatedStartTimeDelay,
          tablesEnumConfig.productionDelay,
          tablesEnumConfig.operationList
        ],
        isLoading: false
      },
      global: {
        renderStubDefaultSlot: true,
        stubs: {
          YTable: {
            template: '<table><tbody><slot name="body"/></tbody></table>'
          },
          YTableRow: { template: '<tr><slot/></tr>' },
          YTooltip: { template: '<div><slot/></div>' },
          YIcon: true,
          ActionPopover: true,
          YSearch: true,
          ModalOperationByPt: true,
          ModalOneProductionTaskNew: true,
          teleport: true
        }
      }
    });

    await flushPromises();

    // Одинаковый id операции в двух ПЗ не должен объединять её значения.
    expect(
      wrapper
        .findAll('.table-td-operation__delay-value')
        .map(value => value.text())
    ).toEqual(['-00:30', '-00:30', '-00:30', '01:00', '-02:00', '00:00']);
    expect(
      wrapper
        .findAll(
          '[data-testid="OperationTableProduction-tdWorkStartReadinessDelay"]'
        )
        .map(cell => cell.text())
    ).toEqual(['10:00', '10:00']);

    await wrapper.setProps({
      items: [
        {
          ...first,
          operations: [
            {
              ...operation,
              workStartReadinessDelay: 0,
              calculatedStartTimeDelay: null,
              productionDelay: 90
            }
          ]
        },
        second
      ]
    });

    // Повторная загрузка меняет только свою строку и сохраняет нули и пропуски.
    expect(
      wrapper
        .findAll('.table-td-operation__delay-value')
        .map(value => value.text())
    ).toEqual(['00:00', '—', '01:30', '01:00', '-02:00', '00:00']);
  });
});
