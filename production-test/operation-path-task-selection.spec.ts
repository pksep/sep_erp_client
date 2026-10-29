import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { enableAutoUnmount, flushPromises, mount } from '@vue/test-utils';
import { EntityTypes } from '@pksep/zod-shared';
import OperationPathTasks from '@/components/ProductionTask/OperationPathTasks.vue';

const api = vi.hoisted(() => ({ tasks: vi.fn(), allowed: true }));

vi.mock('@/api/production-task', () => ({
  default: (): object => ({ fetchProductionTasksByEntity: api.tasks })
}));

vi.mock('@/stores/permissions', () => ({
  usePermissionsStore: (): object => ({
    canRequirement: (): boolean => api.allowed
  })
}));

vi.mock('@/api/stock-order', () => ({
  default: (): object => ({
    fetchStockOrdersByObjectId: async (): Promise<object[]> => []
  })
}));

vi.mock('@/api/shipments', () => ({
  default: (): object => ({
    fetchGetShipmentItemsByEntity: async (): Promise<object[]> => []
  })
}));

enableAutoUnmount(afterEach);

/** Монтирует общий список обеих модалок с изолированным API. */
const mountTasks = (
  productionTaskId: number | null = null
): ReturnType<typeof mount> =>
  mount(OperationPathTasks, {
    props: { entityId: 12, entityType: EntityTypes.cbed, productionTaskId },
    global: { stubs: { ProductionTaskNumber: true, MiniLoader: true } }
  });

beforeEach((): void => {
  api.allowed = true;
  api.tasks.mockReset().mockResolvedValue([
    { id: 10, productionOperationPosId: null, quantity: 99 },
    { id: 91, productionOperationPosId: 71, quantity: 5 },
    { id: 92, productionOperationPosId: 72, quantity: 2 }
  ]);
});

describe('Единый контекст ПЗ при открытии производственного пути', () => {
  it('без входного ПЗ выбирает общий контекст заказов склада', async (): Promise<void> => {
    const wrapper = mountTasks();
    await flushPromises();
    expect(wrapper.emitted('unmount-select')?.[0]).toEqual([null]);
    expect(wrapper.findAll('input:checked')).toHaveLength(1);
    expect(
      wrapper.get('[data-testid="OperationPathOrders-Stock-Select"]').element
    ).toHaveProperty('checked', true);
    await wrapper.vm.refresh();
    expect(wrapper.emitted('unmount-select')?.at(-1)).toEqual([null]);
  });

  it('сохраняет переданное ПЗ при повторной загрузке', async (): Promise<void> => {
    const wrapper = mountTasks(92);
    await flushPromises();
    await wrapper.setProps({ entityId: 13 });
    await flushPromises();
    expect(wrapper.emitted('unmount-select')).toEqual([
      [expect.objectContaining({ id: 92, quantity: 2 })],
      [expect.objectContaining({ id: 92, quantity: 2 })]
    ]);
  });

  it('вместо недоступного ПЗ оставляет общий контекст', async (): Promise<void> => {
    const wrapper = mountTasks(999);
    await flushPromises();
    expect(wrapper.emitted('unmount-select')?.[0]).toEqual([null]);
  });

  it('переключает единственный флажок между конкретным ПЗ и заказами склада', async (): Promise<void> => {
    const wrapper = mountTasks(92);
    await flushPromises();
    expect(wrapper.findAll('input:checked')).toHaveLength(1);
    expect(
      wrapper.get('[data-testid="OperationPathTasks-Task-92"] input').element
    ).toHaveProperty('checked', true);
    expect(
      wrapper.get('[data-testid="OperationPathOrders-Stock-Select"]').element
    ).toHaveProperty('checked', false);

    await wrapper
      .get('[data-testid="OperationPathOrders-Stock-Select"]')
      .trigger('click');
    expect(wrapper.emitted('unmount-select')?.at(-1)).toEqual([null]);
    await wrapper.setProps({ productionTaskId: null });
    expect(wrapper.findAll('input:checked')).toHaveLength(1);
    expect(
      wrapper.get('[data-testid="OperationPathOrders-Stock-Select"]').element
    ).toHaveProperty('checked', true);

    await wrapper
      .get('[data-testid="OperationPathOrders-Stock-Select"]')
      .trigger('click');
    expect(wrapper.findAll('input:checked')).toHaveLength(1);

    await wrapper
      .get('[data-testid="OperationPathTasks-Task-91"] input')
      .trigger('click');
    expect(wrapper.emitted('unmount-select')?.at(-1)).toEqual([
      expect.objectContaining({ id: 91 })
    ]);
    await wrapper.setProps({ productionTaskId: 91 });
    await wrapper.vm.refresh();
    expect(wrapper.findAll('input:checked')).toHaveLength(1);
    expect(
      wrapper.get('[data-testid="OperationPathTasks-Task-91"] input').element
    ).toHaveProperty('checked', true);
    await wrapper
      .get('[data-testid="OperationPathTasks-Task-91"] input')
      .trigger('click');
    expect(wrapper.findAll('input:checked')).toHaveLength(1);
    expect(wrapper.emitted('unmount-select')?.at(-1)).toEqual([
      expect.objectContaining({ id: 91 })
    ]);
  });

  it('при отсутствии заданий оставляет пустой список без фиктивного выбора', async (): Promise<void> => {
    api.tasks.mockResolvedValue([]);
    const wrapper = mountTasks();
    await flushPromises();
    expect(wrapper.emitted('unmount-select')?.[0]).toEqual([null]);
    expect(wrapper.text()).toContain('Производственные задания');
    expect(wrapper.text()).not.toContain('Заказано на склад');
  });

  it('без права просмотра не запрашивает и не выбирает ПЗ', async (): Promise<void> => {
    api.allowed = false;
    const wrapper = mountTasks();
    await flushPromises();
    expect(api.tasks).not.toHaveBeenCalled();
    expect(wrapper.emitted('unmount-select')).toBeUndefined();
  });
});
