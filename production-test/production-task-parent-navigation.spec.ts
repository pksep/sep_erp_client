import { afterEach, describe, expect, it } from 'vitest';
import { enableAutoUnmount, shallowMount } from '@vue/test-utils';
import { IzdType, type PlanningOrderDocument } from '@pksep/zod-shared';
import DemandTable from '@/components/modals/ModalShipmentToIzed/TableDemandOrder.vue';
import TaskModal from '@/components/Production/ModalOneProductionTaskNew.vue';
import ParentsTable from '@/components/ProductionTask/TablePTByEntity.vue';
import type { ITableDemandOrderItem } from '@/components/modals/ModalShipmentToIzed/interface';

enableAutoUnmount(afterEach);

const global = {
  directives: { 'permission-disabled': {}, 'number-colored': {} },
  stubs: {
    YTable: { template: '<table><slot name="body"/></table>' },
    YTableRow: { template: '<tr><slot/></tr>' },
    YTableTd: { template: '<td><slot/></td>' },
    TableParentRow: {
      props: ['item', 'prefix'],
      template:
        '<tbody><tr><slot :item="item" :lvl="1" :has-children="false" :is-open="false" :count-open-rowspan-by-children="1"/></tr></tbody>'
    },
    teleport: true
  }
};

/** Создаёт строку дерева потребности с одним связанным производственным заданием. */
function demand(entityId: number, entityType: IzdType): ITableDemandOrderItem {
  const document: PlanningOrderDocument = {
    documentId: 995,
    documentType: 'production-task',
    entityId,
    entityType,
    entityName: 'Позиция',
    entityDesignation: '',
    entityAvatar: null,
    entityAttention: false,
    entityDiscontinued: false,
    entityDescription: '',
    operationsCount: 0,
    numberOrder: '995',
    orderDate: null,
    plannedShipmentDate: null,
    warehouseReadinessDate: null,
    quantity: 1,
    completedQuantity: 0,
    remainingQuantity: 1
  };

  return {
    id: `${entityType}-${entityId}`,
    entityId,
    entityType,
    entityName: 'Позиция',
    entityDesignation: '',
    entityAvatar: null,
    entityAttention: false,
    entityDiscontinued: false,
    entityDescription: '',
    operationsCount: 0,
    isRelative: true,
    parentId: null,
    parentType: null,
    countToNeeds: 1,
    assembleId: null,
    metalloworkingId: null,
    needDate: null,
    quantity: 1,
    stockQuantity: 0,
    stockCoveredQuantity: 0,
    afterStockQuantity: 1,
    stockOrderCoveredQuantity: 0,
    deficitQuantity: 1,
    isSurplus: false,
    isCovered: false,
    sourceDocument: null,
    coverDocuments: [
      {
        ...document,
        documentId: 1,
        documentType: 'stock-order',
        coveredQuantity: 1,
        productionTaskDocuments: [document]
      }
    ],
    children: []
  };
}

describe('Переход к родительскому ПЗ из потребности', (): void => {
  it('выделяет выбранного родителя верхнего уровня и очищает рамку при переходе к ПЗ ребёнка', async (): Promise<void> => {
    const wrapper = shallowMount(DemandTable, {
      props: {
        targetEntityType: IzdType.detal,
        parentHighlightSource: { entityId: 42, entityType: 'detal' },
        items: [demand(42, IzdType.detal), demand(10, IzdType.product)]
      },
      global
    });
    await wrapper
      .get(
        '[data-testid="TableDemandOrder-Rowproduct-10-NumberProductionTask"] .table-demand-order__production-task'
      )
      .trigger('click');
    const modal = wrapper.findComponent(TaskModal);
    expect(modal.props('id')).toBe(995);
    expect(modal.props('open')).toBe(true);
    expect(modal.props('parentHighlightEntities')).toEqual([
      { entityId: 10, entityType: 'product' }
    ]);

    modal.vm.$emit('unmount-close');
    await wrapper.vm.$nextTick();
    await wrapper
      .get(
        '[data-testid="TableDemandOrder-Rowdetal-42-NumberProductionTask"] .table-demand-order__production-task'
      )
      .trigger('click');
    expect(
      wrapper.findComponent(TaskModal).props('parentHighlightEntities')
    ).toEqual([]);
  });

  it('обводит только строки родителей в общем окне списка, сохраняя строку самого ПЗ', async (): Promise<void> => {
    const wrapper = shallowMount(ParentsTable, {
      props: {
        highlightParentRows: true,
        tasks: [
          {
            id: 995,
            type: IzdType.cbed,
            startTime: '',
            dateExecution: '',
            calculateStartTime: null,
            equipmentId: null,
            userId: null,
            items: [
              {
                id: 10,
                type: IzdType.cbed,
                typeLabel: 'Сборка',
                name: 'Родитель',
                designation: '',
                demand: 1,
                deficit: 0,
                attention: false,
                discontinued: false,
                description: ''
              }
            ]
          }
        ]
      },
      global
    });
    expect(wrapper.get('.table-pt-by-entity__row_entity').classes()).toContain(
      'production-task-parent-row'
    );
    expect(wrapper.get('.table-pt-by-entity__row_pt').classes()).not.toContain(
      'production-task-parent-row'
    );
    await wrapper.setProps({ highlightParentRows: false });
    expect(wrapper.findAll('.production-task-parent-row')).toHaveLength(0);
  });
});
