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

vi.mock('@/components/ProductionTask/OperationPathOrders.vue', () => ({
  default: { template: '<tbody />' }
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
  it('без входного ПЗ выбирает первое задание с позицией сущности', async (): Promise<void> => {
    const wrapper = mountTasks();
    await flushPromises();
    expect(wrapper.emitted('unmount-select')?.[0]).toEqual([
      expect.objectContaining({ id: 91, quantity: 5 })
    ]);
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

  it('вместо недоступного ПЗ выбирает первое доступное', async (): Promise<void> => {
    const wrapper = mountTasks(999);
    await flushPromises();
    expect(wrapper.emitted('unmount-select')?.[0]).toEqual([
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
