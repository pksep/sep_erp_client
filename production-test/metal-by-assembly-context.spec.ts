import { afterEach, describe, expect, it } from 'vitest';
import { enableAutoUnmount, flushPromises, mount } from '@vue/test-utils';
import { StockOrderType, tablesEnumConfig } from '@pksep/zod-shared';
import OperationTableProductionMO from '@/components/OnlineBoard/OperationTableProductionMO.vue';
import { usePermissionsStore } from '@/stores/permissions';

enableAutoUnmount(afterEach);

describe('МО по ПЗ сборки: контекст строки', () => {
  it('различает ПЗ одной детали и открывает операции и задание выбранной строки', async (): Promise<void> => {
    usePermissionsStore().$patch({
      _available: true,
      _permissionKeys: ['production.tasks:view', 'catalog.detals:view']
    });

    const item = {
      detalId: 30,
      detalName: 'Деталь',
      productionTaskId: 10,
      metalloworkingDetalId: 40,
      actualCount: 130,
      shipmentByProductionTask: 3,
      detalTechProcess: { operations: [{ id: 60, idx: 1 }] }
    };
    const wrapper = mount(OperationTableProductionMO, {
      props: {
        items: [
          {
            ...item,
            detalProductionTaskId: 99,
            deficitByDetal: -2,
            shipmentByProductionTask: 130
          },
          { ...item, detalProductionTaskId: 100, deficitByDetal: -3 }
        ],
        page: 0,
        searchString: '',
        workingType: StockOrderType.metall,
        totalTime: 0,
        totalTimePerItem: 0,
        totalRemainingTime: 0,
        sortArr: [
          tablesEnumConfig.name,
          tablesEnumConfig.deficitByProductionTask,
          tablesEnumConfig.ordered,
          tablesEnumConfig.orderedByProduction
        ],
        isLoading: false
      },
      global: {
        renderStubDefaultSlot: true,
        stubs: {
          YTable: {
            template: '<div><slot name="body"/></div>'
          },
          YTableRow: { template: '<div><slot/></div>' },
          ActionPopover: {
            props: ['options', 'isShow'],
            template: `<button data-testid="task-action" :data-open="isShow"
              @click="options.find(option => option.value === 'Производственные задания').function()">ПЗ</button>`
          },
          TableNameCell: {
            emits: ['unmount-click-operation'],
            template:
              '<button data-testid="operation-path" @click="$emit(\'unmount-click-operation\')">Операции</button>'
          },
          ModalOneProductionTaskNew: {
            props: ['id', 'open'],
            template: '<div v-if="open" data-testid="task-modal">{{ id }}</div>'
          },
          ModalOperationPathMetaloworking: {
            props: ['productionTaskId', 'open'],
            template:
              '<div v-if="open" data-testid="path-modal">{{ productionTaskId }}</div>'
          },
          ModalDetal: true,
          ModalShipmentsToIzed: true,
          ModalNeedShipmentsToSclad: true,
          ModalProductionTaskByParents: true,
          ModalOperationByPt: true,
          teleport: true
        }
      }
    });

    await flushPromises();

    expect(
      wrapper
        .findAll('[data-testid="OperationTable-tdNeedDeficitCount"]')
        .map(cell => cell.text())
    ).toEqual(['-2', '-3']);

    // Общий объём по ЗС и количество по ПЗ — самостоятельные колонки.
    expect(
      wrapper
        .findAll('[data-testid="OperationTable-tdOrdered"]')
        .map(cell => cell.text())
    ).toEqual(['130', '130']);
    expect(
      wrapper
        .findAll('[data-testid="OperationTable-tdOrderedProductionTaskMO"]')
        .map(cell => cell.text())
    ).toEqual(['130', '3']);

    // Одинаковые деталь и ПЗ сборки сохраняют отдельные состояния меню по ПЗ МО.
    const actions = wrapper.findAll('[data-testid="task-action"]');
    await actions[0].trigger('click');
    expect(wrapper.get('[data-testid="task-modal"]').text()).toBe('99');
    await actions[1].trigger('click');
    expect(wrapper.get('[data-testid="task-modal"]').text()).toBe('100');
    expect(actions.map(action => action.attributes('data-open'))).toEqual([
      undefined,
      'true'
    ]);

    const paths = wrapper.findAll('[data-testid="operation-path"]');
    await paths[0].trigger('click');
    expect(
      wrapper
        .get(
          '[data-testid="OperationTable-PrintControls-ModalOperationPathMetaloworking"]'
        )
        .text()
    ).toBe('99');
    await paths[1].trigger('click');
    expect(
      wrapper
        .get(
          '[data-testid="OperationTable-PrintControls-ModalOperationPathMetaloworking"]'
        )
        .text()
    ).toBe('100');
  });
});
