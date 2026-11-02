import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { enableAutoUnmount, flushPromises, mount } from '@vue/test-utils';
import { EntityTypes, StockOrderType } from '@pksep/zod-shared';
import OperationPathAdditionalProcess from '@/components/ProductionTask/OperationPathAdditionalProcess.vue';
import OperationByPTTable from '@/components/ProductionTask/OperationByPTTable.vue';
import Accordion from '@/UI/Accordion/Accordion.vue';

const api = vi.hoisted(() => ({
  tasks: vi.fn(),
  operations: vi.fn(),
  equipment: vi.fn(),
  user: vi.fn()
}));
vi.mock('@/api/production-task', () => ({
  default: (): object => ({
    fetchProductionTasksByEntity: api.tasks,
    fetchTaskByOperation: api.operations,
    fetchSetEquipmentToProductionTaskItem: api.equipment,
    fetchSetResponsibleToProductionTaskItem: api.user
  })
}));
vi.mock('@/components/ProductionTask/OperationByPTTable.vue', () => ({
  default: {
    name: 'OperationByPTTable',
    props: { items: Array, operationPath: Boolean },
    emits: ['unmount-refresh', 'unmount-change-executer'],
    template: '<div />'
  }
}));
enableAutoUnmount(afterEach);

/** Создаёт ПП с настоящим composable и изолированным транспортом. */
const mountProcess = (): ReturnType<typeof mount> =>
  mount(OperationPathAdditionalProcess, {
    props: {
      entityId: 1,
      catalogEntityId: 2,
      catalogEntityType: EntityTypes.cbed,
      entityType: StockOrderType.ass,
      modalOpen: true,
      operationId: 3,
      productionTaskId: 91
    },
    global: { stubs: { MiniLoader: true } }
  });

beforeEach((): void => {
  api.tasks.mockReset().mockResolvedValue([{ productionOperationPosId: 71 }]);
  api.operations
    .mockReset()
    .mockResolvedValue({
      mainEntity: { productionTaskId: 91 },
      allOperationPositions: [
        {
          productionTaskId: 91,
          operationId: 3,
          operationPositionId: 81,
          type: StockOrderType.ass,
          quantity: 5,
          mainTime: 0,
          helperTime: 0,
          preTime: 0,
          name: 26
        }
      ]
    });
  api.equipment.mockReset().mockResolvedValue(undefined);
  api.user.mockReset().mockResolvedValue(undefined);
});

describe('Обновление остального техпроцесса', () => {
  it('лениво загружает выбранное ПЗ и уведомляет весь путь после сохранения', async (): Promise<void> => {
    const wrapper = mountProcess();
    expect(api.operations).not.toHaveBeenCalled();
    wrapper.getComponent(Accordion).vm.$emit('unmount-toggle', true);
    await flushPromises();
    expect(api.operations).toHaveBeenCalledWith(1, StockOrderType.ass, 3, 91);
    expect(
      wrapper.getComponent(OperationByPTTable).props('operationPath')
    ).toBe(true);
    wrapper.getComponent(OperationByPTTable).vm.$emit('unmount-refresh');
    await flushPromises();
    expect(api.operations).toHaveBeenCalledTimes(2);
    expect(wrapper.emitted('unmount-refresh')).toEqual([[91]]);
    expect(wrapper.getComponent(Accordion).props('open')).toBe(true);
  });

  it('инвалидирует закрытый кеш и перечитывает его при следующем раскрытии', async (): Promise<void> => {
    const wrapper = mountProcess();
    wrapper.getComponent(Accordion).vm.$emit('unmount-toggle', true);
    await flushPromises();
    wrapper.getComponent(Accordion).vm.$emit('unmount-toggle', false);
    await flushPromises();
    await wrapper.vm.refreshIfOpen();
    expect(api.operations).toHaveBeenCalledTimes(1);
    wrapper.getComponent(Accordion).vm.$emit('unmount-toggle', true);
    await flushPromises();
    expect(api.operations).toHaveBeenCalledTimes(2);
  });
});
