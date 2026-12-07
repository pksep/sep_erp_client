import { afterEach, describe, expect, it } from 'vitest';
import { enableAutoUnmount, flushPromises, mount } from '@vue/test-utils';
import {
  OperationSchema,
  StockOrderType,
  tablesEnumConfig
} from '@pksep/zod-shared';
import OperationTable from '@/components/OnlineBoard/OperationTable.vue';
import OperationTableProduction from '@/components/OnlineBoard/OperationTableProduction.vue';
import OperationTableProductionMO from '@/components/OnlineBoard/OperationTableProductionMO.vue';
import { getTimeHoursAndMinutes } from '@/utils/time';

enableAutoUnmount(afterEach);

describe.each([
  ['Общее табло МО', OperationTable, StockOrderType.metall],
  ['Общее табло сборки', OperationTable, StockOrderType.ass],
  ['Табло по ПЗ МО', OperationTableProduction, StockOrderType.metall],
  ['Табло по ПЗ сборки', OperationTableProduction, StockOrderType.ass],
  ['Табло МО по ПЗ сборки', OperationTableProductionMO, StockOrderType.metall]
] as const)('%s: оставшееся время', (_name, component, workingType): void => {
  it('учитывает остаток партии, обнуляет завершённую операцию и обновляется после отметок', async (): Promise<void> => {
    const operations = [
      {
        ...OperationSchema.parse({
          id: 1,
          idx: 1,
          name: 1,
          full_name: 'Токарный-ЧПУ',
          tech_process_id: 7,
          preTime: 30,
          mainTime: 5,
          helperTime: 2
        }),
        actualCount: 10,
        markCreated: 0,
        countCreated: 0,
        // Старое поле остаётся нормой на 1 шт. и не должно определять остаток.
        minutesToDo: 37
      },
      {
        ...OperationSchema.parse({
          id: 2,
          idx: 2,
          name: 2,
          full_name: 'Заготовительная-резка ленточнопильная',
          tech_process_id: 7,
          preTime: 1,
          mainTime: 10
        }),
        actualCount: 10,
        markCreated: 10,
        countCreated: 10,
        minutesToDo: 11
      }
    ];
    const item = {
      id: 263154,
      detalId: 7,
      idx: 1,
      number: 1,
      productionTaskId: 1032,
      dueData: '2026-12-02',
      workingType,
      actualCountByProduction: 10,
      shipmentByProductionTask: 10,
      productionTime: 48,
      productionTimeCurrent: 201,
      productionTimeRemaining: 100,
      entity: {
        id: 7,
        designation: '111.01-19.01.01',
        name: 'Шток (600)',
        techProcesses: { operations }
      },
      detalTechProcess: { operations },
      operations
    };
    const wrapper = mount(component, {
      props: {
        items: [item],
        page: 0,
        searchString: '',
        workingType,
        totalTime: 201,
        totalTimePerItem: 48,
        totalRemainingTime: 100,
        sortArr: [
          tablesEnumConfig.operationList,
          tablesEnumConfig.totalTimePerItem,
          tablesEnumConfig.totalTime,
          tablesEnumConfig.totalRemainingTime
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

    expect(
      wrapper.findAll('.table-td-operation__time').map(cell => cell.text())
    ).toEqual(['01:40', '00:00']);
    expect(
      wrapper.findAll('.table-td-operation__count').map(cell => cell.text())
    ).toEqual(['0/10', '10/10']);

    // Все три итога используют чч:мм и готовые суммы всей выборки из ответа.
    expect(
      wrapper
        .get('.result-row')
        .findAll('td')
        .map(cell => cell.text())
    ).toEqual(['Итого:', '00:48', '03:21', '01:40']);

    if (component === OperationTable) {
      // Остаток строки совпадает с суммой остатков её карточек.
      expect(
        wrapper.get('[data-testid="OperationTable-tdLeftTime"]').text()
      ).toBe('01:40');
    }

    for (const [completed, label] of [
      [4, '01:12'],
      [10, '00:00'],
      [12, '00:00']
    ] as const) {
      const updatedOperations = [
        { ...operations[0], markCreated: completed, countCreated: completed },
        operations[1]
      ];

      await wrapper.setProps({
        items: [
          {
            ...item,
            operations: updatedOperations,
            entity: {
              ...item.entity,
              techProcesses: { operations: updatedOperations }
            },
            detalTechProcess: { operations: updatedOperations }
          }
        ]
      });

      // Подготовка остаётся однократной для непустого остатка и исчезает при нуле.
      expect(
        wrapper.findAll('.table-td-operation__time').map(cell => cell.text())
      ).toEqual([label, '00:00']);
    }

    if (component === OperationTableProduction) {
      // Общие отметки других ПЗ не закрывают оставшееся количество своего задания.
      await wrapper.setProps({
        items: [
          { ...item, operations: [{ ...operations[0], markCreated: 100 }] }
        ]
      });

      expect(wrapper.get('.table-td-operation__time').text()).toBe('01:40');
    }

    await wrapper.setProps({
      items: [item, { ...item, id: 263155 }],
      totalTimePerItem: 96,
      totalTime: 402,
      totalRemainingTime: 200
    });

    // При обновлении выборки итог остаётся суммой соответствующих колонок.
    expect(
      wrapper
        .get('.result-row')
        .findAll('td')
        .map(cell => cell.text())
    ).toEqual(['Итого:', '01:36', '06:42', '03:20']);

    await wrapper.setProps({ totalRemainingTime: 6000 });

    // Итог всей выборки может превышать сумму загруженных строк и 24 часа.
    expect(wrapper.get('.result-row').text()).toContain('100:00');
  });
});

describe('Формат длительности онлайн-табло', (): void => {
  it.each([
    [0, '00:00'],
    [11, '00:11'],
    [100, '01:40'],
    [-20, '-00:20'],
    [-90, '-01:30'],
    [59.6, '01:00'],
    [6000, '100:00']
  ])('форматирует %s минут как %s', (minutes, expected): void => {
    // Длительность хранится в минутах, включая отрицательные просрочки.
    expect(getTimeHoursAndMinutes(minutes)).toBe(expected);
  });
});
