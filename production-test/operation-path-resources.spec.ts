import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { enableAutoUnmount, flushPromises, mount } from '@vue/test-utils';
import { WorkStartCalcType } from '@pksep/zod-shared';
import OperationPathResource from '@/components/ProductionTask/OperationPathResource.vue';
import type { IOperationPathStartTimeOperation } from '@/components/ProductionTask/interface/operation-path-start-time';
import { BaseFilter } from '@pksep/yui';
import { ClientError } from '@pksep/reqi';
import { createMemoryHistory, createRouter } from 'vue-router';
import type { TPermissionPolicy } from '@/stores/interfaces/permissions/interface';

const api = vi.hoisted(() => ({
  equipment: vi.fn(),
  user: vi.fn(),
  loadEquipment: vi.fn(),
  loadUsers: vi.fn(),
  canUpdate: true,
  message: vi.fn()
}));

vi.mock('@/api/production-task', () => ({
  default: (): object => ({
    fetchSetEquipmentToProductionTaskItem: api.equipment,
    fetchSetResponsibleToProductionTaskItem: api.user
  })
}));
vi.mock('@/extensions/equipments/use-equipments-filter', () => ({
  default: (): object => ({
    state: {
      optionsByTypeOperationId: {
        26: [
          { key: '27', value: 'Станок 1' },
          { key: '28', value: 'Станок 2' }
        ]
      }
    },
    loadEquipmentForFilter: api.loadEquipment,
    resetParams: vi.fn()
  })
}));
vi.mock('@/extensions/users/use-users-filter', () => ({
  default: (): object => ({
    state: {
      optionsByTypeOperationId: {
        26: [
          { key: '17', value: 'Первый' },
          { key: '18', value: 'Второй' }
        ]
      }
    },
    loadUsersForFilter: api.loadUsers,
    resetParams: vi.fn()
  })
}));
vi.mock('@/stores/permissions', () => ({
  usePermissionsStore: (): object => ({
    canRequirement: (permission?: TPermissionPolicy): boolean =>
      permission && 'action' in permission && permission.action === 'view'
        ? true
        : api.canUpdate,
    $subscribe: vi.fn(() => vi.fn())
  })
}));
vi.mock('@/utils', async importOriginal => ({
  ...(await importOriginal<object>()),
  showMessage: api.message
}));

beforeEach((): void => {
  vi.clearAllMocks();
  api.canUpdate = true;
  api.equipment.mockResolvedValue(true);
  api.user.mockResolvedValue(true);
});

vi.mock('@/components/Production/ModalOneProductionTaskNew.vue', () => ({
  __esModule: true,
  default: {
    name: 'ModalOneProductionTaskNew',
    props: {
      id: Number,
      initialSplitEntityId: Number,
      initialSplitOperationPositionId: Number,
      allowTaskSplitFromOperation: Boolean,
      operationSplitOnly: Boolean
    },
    emits: ['unmount-close', 'unmount-updated'],
    template: '<div />'
  }
}));

enableAutoUnmount(afterEach);

/** Создаёт сохранённую позицию без привязки к настоящим данным ERP. */
const operation = (): IOperationPathStartTimeOperation => ({
  id: 10,
  idx: 1,
  name: 26,
  full_name: 'Проверочная операция',
  ban: false,
  preTime: 0,
  helperTime: 0,
  mainTime: 10,
  generalCountTime: '',
  description: '',
  instrumentList: '',
  instrumentID: null,
  instrumentMerList: '',
  instrumentMerID: null,
  instrumentOsnList: '',
  instrumentOsnID: null,
  eqList: '',
  eqID: null,
  tOperationId: 26,
  tech_process_id: 3,
  workStartCalcType: WorkStartCalcType.automatic,
  operationPositionId: 71,
  userLogin: 'Исполнитель',
  equipmentName: 'Станок'
});

describe('Ресурсы основного производственного пути', () => {
  it.each([false, true])(
    'разрешает станок соседней операции того же названия (доли: %s)',
    async (split): Promise<void> => {
      const current = { ...operation(), equipmentId: 28 };
      const previous = {
        ...operation(),
        id: 11,
        operationPositionId: 72,
        equipmentId: 27,
        startTimeAssignments: split
          ? [
              {
                id: 82,
                quantity: 2,
                startTime: null,
                isManualStartTime: false,
                isRelevant: true,
                equipmentId: 27,
                equipmentName: 'Станок 1'
              }
            ]
          : []
      };
      const wrapper = mount(OperationPathResource, {
        props: {
          operation: current,
          operations: [previous, current],
          entityId: 2,
          productionTaskId: 91,
          equipment: true
        },
        global: { stubs: { teleport: true } }
      });
      const filter = wrapper.getComponent(BaseFilter);
      expect(filter.props('options')[0].disabled).toBeFalsy();
      filter.vm.$emit('change', '27');
      await flushPromises();
      expect(api.equipment).toHaveBeenCalledWith(71, 27, undefined);
      expect(wrapper.emitted('unmount-refresh')).toEqual([[]]);
    }
  );

  it.each([false, true])(
    'назначает пустой ресурс из списка без формы разделения (оборудование: %s)',
    async (equipment): Promise<void> => {
      const wrapper = mount(OperationPathResource, {
        props: {
          operation: { ...operation(), userLogin: null, equipmentName: null },
          entityId: 2,
          productionTaskId: 91,
          equipment
        },
        global: { stubs: { teleport: true } }
      });
      await wrapper.get('.operation-path-resource__select').trigger('click');
      await flushPromises();
      expect(
        equipment ? api.loadEquipment : api.loadUsers
      ).toHaveBeenCalledWith(26);
      expect(
        wrapper.findComponent({ name: 'ModalOneProductionTaskNew' }).exists()
      ).toBe(false);
      await wrapper.findAll('li.select-list-yui-kit__item')[1].trigger('click');
      await flushPromises();
      if (equipment) {
        expect(api.equipment).toHaveBeenCalledWith(71, 28, undefined);
        expect(api.user).not.toHaveBeenCalled();
      } else {
        expect(api.user).toHaveBeenCalledWith(
          { productionPosId: 71, userId: 18 },
          undefined
        );
        expect(api.equipment).not.toHaveBeenCalled();
      }
      expect(wrapper.emitted('unmount-refresh')).toEqual([[]]);
    }
  );

  it.each([false, true])(
    'меняет ресурс конкретной доли, в том числе единственной (оборудование: %s)',
    async (equipment): Promise<void> => {
      const value = {
        ...operation(),
        startTimeAssignments: [
          {
            id: 81,
            quantity: 5,
            startTime: null,
            isManualStartTime: false,
            isRelevant: true,
            userId: 17,
            userLogin: 'Первый',
            equipmentId: 27,
            equipmentName: 'Станок 1'
          }
        ]
      };
      const wrapper = mount(OperationPathResource, {
        props: {
          operation: value,
          entityId: 2,
          productionTaskId: 91,
          equipment
        },
        global: { stubs: { teleport: true } }
      });
      await wrapper.get('.operation-path-resource__change').trigger('click');
      await flushPromises();
      expect(
        equipment ? api.loadEquipment : api.loadUsers
      ).toHaveBeenCalledWith(26);
      expect(
        wrapper.findComponent({ name: 'ModalOneProductionTaskNew' }).exists()
      ).toBe(false);
      wrapper
        .getComponent(BaseFilter)
        .vm.$emit('change', equipment ? '28' : '18');
      await flushPromises();
      if (equipment) expect(api.equipment).toHaveBeenCalledWith(71, 28, 81);
      else
        expect(api.user).toHaveBeenCalledWith(
          { productionPosId: 71, userId: 18 },
          81
        );
      expect(wrapper.emitted('unmount-refresh')).toEqual([[]]);
    }
  );

  it.each([false, true])(
    'блокирует занятые ресурсы по правилам остального ТП (оборудование: %s)',
    async (equipment): Promise<void> => {
      const first = {
        id: 81,
        quantity: 2,
        startTime: null,
        isManualStartTime: false,
        isRelevant: true,
        userId: 17,
        userLogin: 'Первый',
        equipmentId: 27,
        equipmentName: 'Станок 1'
      };
      const second = { ...first, id: 82, userId: 18, equipmentId: 28 };
      const fullOperation = {
        ...operation(),
        startTimeAssignments: [first, second]
      };
      const wrapper = mount(OperationPathResource, {
        props: {
          operation: { ...fullOperation, startTimeAssignments: [first] },
          operations: [fullOperation],
          entityId: 2,
          productionTaskId: 91,
          equipment,
          isAssembly: !equipment
        },
        global: { stubs: { teleport: true } }
      });
      const filter = wrapper.getComponent(BaseFilter);
      expect(filter.props('options')).toMatchObject([
        { disabled: false },
        { disabled: true }
      ]);
      filter.vm.$emit('change', equipment ? '28' : '18');
      await flushPromises();
      expect(api.equipment).not.toHaveBeenCalled();
      expect(api.user).not.toHaveBeenCalled();
      // Другой вид производства разрешает повтор, как и каноническая таблица.
      await wrapper.setProps({ isAssembly: equipment });
      expect(wrapper.getComponent(BaseFilter).props('options')).toMatchObject([
        { disabled: false },
        { disabled: false }
      ]);
    }
  );

  it('не позволяет менять ресурс без права редактирования', async (): Promise<void> => {
    api.canUpdate = false;
    const wrapper = mount(OperationPathResource, {
      props: { operation: operation(), entityId: 2, productionTaskId: 91 },
      global: { stubs: { teleport: true } }
    });
    expect(
      wrapper.get('.operation-path-resource__change').attributes('disabled')
    ).toBeDefined();
    wrapper.getComponent(BaseFilter).vm.$emit('change', '18');
    await flushPromises();
    expect(api.user).not.toHaveBeenCalled();
  });

  it('при отказе API сохраняет прежний ресурс и позволяет повторить выбор', async (): Promise<void> => {
    api.user.mockRejectedValueOnce(new ClientError(409, 'Ресурс занят'));
    const wrapper = mount(OperationPathResource, {
      props: { operation: operation(), entityId: 2, productionTaskId: 91 },
      global: { stubs: { teleport: true } }
    });
    wrapper.getComponent(BaseFilter).vm.$emit('change', '18');
    await flushPromises();
    expect(api.message).toHaveBeenCalledWith('', 'Ресурс занят', 'e');
    expect(wrapper.emitted('unmount-refresh')).toBeUndefined();
    expect(wrapper.get('.operation-path-resource__name').text()).toBe(
      'Исполнитель'
    );
    expect(
      wrapper.get('.operation-path-resource__change').attributes('disabled')
    ).toBeUndefined();
    wrapper.getComponent(BaseFilter).vm.$emit('change', '18');
    await flushPromises();
    expect(api.user).toHaveBeenCalledTimes(2);
    expect(wrapper.emitted('unmount-refresh')).toEqual([[]]);
  });

  it('сохраняет переход к ПЗ ресурса при доступе только на просмотр', async (): Promise<void> => {
    api.canUpdate = false;
    const router = createRouter({
      history: createMemoryHistory(),
      routes: [
        {
          path: '/equipment/:equipmentId/:taskId',
          name: 'task-by-equipment',
          component: { template: '<div />' }
        }
      ]
    });
    const open = vi.spyOn(window, 'open').mockReturnValue(null);
    const wrapper = mount(OperationPathResource, {
      props: {
        operation: { ...operation(), equipmentId: 27 },
        entityId: 2,
        productionTaskId: 91,
        equipment: true
      },
      global: { plugins: [router], stubs: { teleport: true } }
    });
    expect(wrapper.getComponent(BaseFilter).props('disabled')).toBe(true);
    expect(
      wrapper.get('.operation-path-resource__name').attributes('disabled')
    ).toBeUndefined();
    await wrapper.get('.operation-path-resource__name').trigger('click');
    expect(open).toHaveBeenCalledWith('/equipment/27/null', '_blank');
    expect(api.equipment).not.toHaveBeenCalled();
    open.mockRestore();
  });

  it('блокирует повторное сохранение и не обновляет другое ПЗ запоздалым ответом', async (): Promise<void> => {
    let resolveSave: (value: boolean) => void = (): void => {};
    api.equipment.mockReturnValue(
      new Promise<boolean>(resolve => {
        resolveSave = resolve;
      })
    );
    const wrapper = mount(OperationPathResource, {
      props: {
        operation: operation(),
        entityId: 2,
        productionTaskId: 91,
        equipment: true
      },
      global: { stubs: { teleport: true } }
    });
    const filter = wrapper.getComponent(BaseFilter);
    filter.vm.$emit('change', '28');
    filter.vm.$emit('change', '27');
    await flushPromises();
    expect(api.equipment).toHaveBeenCalledTimes(1);
    expect(
      wrapper.get('.operation-path-resource__change').attributes('disabled')
    ).toBeDefined();
    await wrapper.setProps({ productionTaskId: 92 });
    resolveSave(true);
    await flushPromises();
    expect(wrapper.emitted('unmount-refresh')).toBeUndefined();
  });

  it.each([false, true])(
    'после отмены разделения убирает количество у ресурса (оборудование: %s)',
    async (equipment): Promise<void> => {
      const first = {
        id: 81,
        quantity: 2,
        startTime: null,
        isManualStartTime: false,
        isRelevant: true,
        userId: 17,
        userLogin: 'Первый исполнитель',
        equipmentId: 27,
        equipmentName: 'Первый станок'
      };
      const value = {
        ...operation(),
        startTimeAssignments: [first, { ...first, id: 82, quantity: 3 }]
      };
      const wrapper = mount(OperationPathResource, {
        props: {
          operation: value,
          entityId: 2,
          productionTaskId: 91,
          equipment
        },
        global: { stubs: { teleport: true } }
      });
      expect(
        wrapper.findAll('.operation-path-resource__assignment')
      ).toHaveLength(2);
      expect(wrapper.text()).toContain('(2/0)');
      expect(wrapper.text()).toContain('(3/0)');

      await wrapper.setProps({
        operation: {
          ...value,
          startTimeAssignments: [{ ...first, quantity: 5 }]
        }
      });
      expect(
        wrapper.findAll('.operation-path-resource__assignment')
      ).toHaveLength(1);
      expect(wrapper.get('.operation-path-resource__name').text()).toBe(
        equipment ? first.equipmentName : first.userLogin
      );
      expect(wrapper.text()).not.toContain('(5/');
      expect(
        wrapper
          .get('button[aria-label="Разделить операцию"]')
          .attributes('disabled')
      ).toBeUndefined();
    }
  );

  it('передаёт точные ПЗ, сущность и операцию в штатную форму и закрывает старый контекст', async (): Promise<void> => {
    const wrapper = mount(OperationPathResource, {
      props: { operation: operation(), entityId: 2, productionTaskId: 91 },
      global: { stubs: { teleport: true } }
    });
    expect(wrapper.get('.operation-path-resource__name').text()).toBe(
      'Исполнитель'
    );
    expect(
      wrapper.get('button[aria-label="Изменить исполнителя"]').exists()
    ).toBe(true);
    await wrapper
      .get('button[aria-label="Разделить операцию"]')
      .trigger('click');
    await flushPromises();
    const editor = wrapper.getComponent({ name: 'ModalOneProductionTaskNew' });
    expect(editor.props()).toMatchObject({
      id: 91,
      initialSplitEntityId: 2,
      initialSplitOperationPositionId: 71,
      allowTaskSplitFromOperation: true,
      operationSplitOnly: true
    });
    editor.vm.$emit('unmount-updated');
    expect(wrapper.emitted('unmount-refresh')).toEqual([[]]);
    await wrapper.setProps({ productionTaskId: 92 });
    expect(
      wrapper.findComponent({ name: 'ModalOneProductionTaskNew' }).exists()
    ).toBe(false);
  });

  it('сохраняет общий просмотр склада без неадресного редактирования', async (): Promise<void> => {
    const wrapper = mount(OperationPathResource, {
      props: { operation: operation(), entityId: 2 },
      global: { stubs: { teleport: true } }
    });
    expect(wrapper.text()).toContain('Исполнитель');
    const edit = wrapper.get(
      'button[aria-label="Для назначения ресурсов выберите ПЗ"]'
    );
    expect(edit.attributes('disabled')).toBeDefined();
    await edit.trigger('click');
    await flushPromises();
    expect(
      wrapper.findComponent({ name: 'ModalOneProductionTaskNew' }).exists()
    ).toBe(false);
  });
});
