import { afterEach, describe, expect, it, vi } from 'vitest';
import { enableAutoUnmount, flushPromises, mount } from '@vue/test-utils';
import { createMemoryHistory, createRouter } from 'vue-router';
import { StockOrderType, WorkStartCalcType } from '@pksep/zod-shared';
import OperationByPTTable from '@/components/ProductionTask/OperationByPTTable.vue';
import { ExecutiveTypeEnum } from '@/components/ProductionTask/enums';
import type {
  IOperationByPtAssignment,
  IOperationByPtTableItem
} from '@/components/ProductionTask/interface';

vi.mock('@/components/Production/ModalOneProductionTaskNew.vue', () => ({
  default: {
    name: 'ModalOneProductionTaskNew',
    props: [
      'id',
      'allowTaskSplitFromOperation',
      'decompositionOnly',
      'initialSplitEntityId',
      'initialSplitOperationPositionId',
      'open',
      'operationSplitOnly'
    ],
    emits: ['unmount-close', 'unmount-updated'],
    template: '<div />'
  }
}));
vi.mock('@/components/Equipment/ModalInformation.vue', () => ({
  default: { template: '<div />' }
}));
vi.mock('@/components/Users/ModalUserInfo.vue', () => ({
  default: { template: '<div />' }
}));
vi.mock('@/components/ProductionTask/ProductionTaskNumber.vue', () => ({
  default: { template: '<span>ПЗ91</span>' }
}));
vi.mock('@/extensions/users/use-users-filter', () => ({
  default: (): object => ({
    state: { optionsByTypeOperationId: {} },
    loadUsersForFilter: vi.fn(),
    resetParams: vi.fn(),
    getUserById: vi.fn()
  })
}));
vi.mock('@/extensions/equipments/use-equipments-filter', () => ({
  default: (): object => ({
    state: { optionsByTypeOperationId: {} },
    loadEquipmentForFilter: vi.fn(),
    paginate: vi.fn(),
    resetParams: vi.fn(),
    getEquipmentById: vi.fn()
  })
}));

enableAutoUnmount(afterEach);

/** Сохраняет основное назначение с собственными ресурсами, датой и отметками. */
const primary = (): IOperationByPtAssignment => ({
  id: 81,
  priority: 1,
  quantity: 2,
  countCreated: 1,
  userId: 17,
  userLogin: 'Основной исполнитель',
  equipmentId: 27,
  equipmentName: 'Основной станок',
  startTime: new Date('2026-10-30T10:00:00Z'),
  calculateStartTime: null,
  workStartReadinessDelay: -90,
  isManualStartTime: true,
  isRelevant: true
});

/** Создаёт ответ таблицы со старыми общими ресурсами для проверки приоритета назначения. */
const items = (
  assignments: IOperationByPtAssignment[]
): IOperationByPtTableItem[] => [
  {
    id: 91,
    parentProductionTaskId: null,
    transferableQuantity: 5,
    orderedByPt: 5,
    operations: [
      {
        id: 10,
        operationPosId: 71,
        productionOperationId: 11,
        name: 'Токарная',
        userId: 18,
        userLogin: 'Старый исполнитель',
        equipmentId: 28,
        equipmentName: 'Старый станок',
        timeToPrepare: 10,
        complited: 0,
        startTime: '',
        mainTime: 10,
        requiredTime: undefined,
        plannedTime: null,
        calculateStartTime: null,
        type: StockOrderType.ass,
        executerEntity: null,
        executerType: ExecutiveTypeEnum.equipment,
        workStartCalcType: WorkStartCalcType.automatic,
        assignments
      }
    ]
  }
];

describe('Отмена разделения в остальном технологическом процессе', () => {
  it.each([false, true])(
    'открывает разделение операции из исполнителя и оборудования (назначение: %s)',
    async (assigned): Promise<void> => {
      const values = items(assigned ? [primary()] : []);
      if (!assigned) {
        values[0].operations[0].userId = null;
        values[0].operations[0].userLogin = null;
      }
      const wrapper = mount(OperationByPTTable, {
        props: {
          items: values,
          type: StockOrderType.ass,
          entityId: 2,
          operationPath: true,
          productionTaskId: 91
        },
        global: {
          plugins: [
            createRouter({ history: createMemoryHistory(), routes: [] })
          ],
          directives: { 'permission-disabled': {}, 'number-colored': {} },
          stubs: { teleport: true, OperationPathStartTimeControl: true }
        }
      });
      const userCell = wrapper.get(
        `[data-testid="OperationByPTTable-${assigned ? 'assignment-81' : 'operation-71'}-User"]`
      );
      const equipmentCell = wrapper.get('[data-testid$="-Execution"]');
      for (const [index, cell] of [userCell, equipmentCell].entries()) {
        await cell
          .get('button[aria-label="Разделить операцию"]')
          .trigger('click');
        const modal = wrapper.getComponent({
          name: 'ModalOneProductionTaskNew'
        });
        expect(modal.props()).toMatchObject({
          id: 91,
          open: true,
          initialSplitEntityId: 2,
          initialSplitOperationPositionId: 71,
          operationSplitOnly: true,
          allowTaskSplitFromOperation: true,
          decompositionOnly: false
        });
        modal.vm.$emit('unmount-updated');
        expect(wrapper.emitted('unmount-refresh')).toHaveLength(index + 1);
        modal.vm.$emit('unmount-close');
        await flushPromises();
        expect(
          wrapper
            .getComponent({ name: 'ModalOneProductionTaskNew' })
            .props('open')
        ).toBe(false);
      }

      // Общий компонент таблицы вне ПП не добавляет второй вход в разделение ПЗ.
      await wrapper.setProps({ operationPath: false });
      expect(
        wrapper
          .get(
            `[data-testid="OperationByPTTable-${assigned ? 'assignment-81' : 'operation-71'}-User"]`
          )
          .find('.production-task-executer-cell__button')
          .exists()
      ).toBe(false);
      expect(
        wrapper.findAll('button[aria-label^="Разделить ПЗ"]')
      ).toHaveLength(1);
    }
  );

  it('убирает счётчики долей, сохраняя ресурсы, отметки и адрес календаря', async (): Promise<void> => {
    const wrapper = mount(OperationByPTTable, {
      props: {
        items: items([
          primary(),
          { ...primary(), id: 82, priority: 2, quantity: 3 }
        ]),
        type: StockOrderType.ass,
        entityId: 2,
        operationPath: true,
        productionTaskId: 91
      },
      global: {
        plugins: [createRouter({ history: createMemoryHistory(), routes: [] })],
        directives: { 'permission-disabled': {}, 'number-colored': {} },
        stubs: {
          teleport: true,
          OperationPathStartTimeControl: {
            name: 'OperationPathStartTimeControl',
            props: ['operation', 'assignmentId'],
            template: '<span />'
          }
        }
      }
    });
    expect(
      wrapper.findAll('.operation-by-pt-table__row_operation')
    ).toHaveLength(2);
    expect(wrapper.text()).toContain('(2/1)');
    expect(wrapper.text()).toContain('(3/1)');

    await wrapper.setProps({
      items: items([{ ...primary(), quantity: 5, countCreated: 4 }])
    });
    expect(
      wrapper.findAll('.operation-by-pt-table__row_operation')
    ).toHaveLength(1);
    expect(
      wrapper
        .findAll('.operation-by-pt-table__executer')
        .map(resource => resource.text())
    ).toEqual(['Основной исполнитель', 'Основной станок']);
    expect(
      wrapper
        .get('[data-testid="OperationByPTTable-RowOperation-91-Complited"]')
        .text()
    ).toBe('5');
    expect(
      wrapper
        .findAll(
          '[data-testid="OperationByPTTable-RowOperation-91-Complited"]'
        )[1]
        .text()
    ).toBe('4');
    const calendar = wrapper.getComponent({
      name: 'OperationPathStartTimeControl'
    });
    expect(calendar.props('assignmentId')).toBe(81);
    expect(calendar.props('operation')).toMatchObject({
      operationPositionId: 71,
      startTime: primary().startTime?.toString(),
      workStartReadinessDelay: primary().workStartReadinessDelay,
      isManualStartTime: true,
      isRelevance: true
    });
  });
});
