import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { enableAutoUnmount, flushPromises, mount } from '@vue/test-utils';
import { EntityTypes } from '@pksep/zod-shared';
import OperationPathTasks from '@/components/ProductionTask/OperationPathTasks.vue';
import OperationPathOrders from '@/components/ProductionTask/OperationPathOrders.vue';

const api = vi.hoisted(() => ({
  tasks: vi.fn(),
  stock: vi.fn(),
  shipments: vi.fn(),
  modalMounts: [] as boolean[],
  allowed: true
}));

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
    fetchStockOrdersByObjectId: api.stock
  })
}));

vi.mock('@/api/shipments', () => ({
  default: (): object => ({
    fetchGetShipmentItemsByEntity: api.shipments
  })
}));

vi.mock('@/components/Production/ModalOneProductionTaskNew.vue', () => ({
  default: {
    name: 'ModalOneProductionTaskNew',
    props: ['id', 'open', 'decompositionOnly', 'initialSplitEntityId'],
    emits: ['unmount-close', 'unmount-updated'],
    mounted(this: { open: boolean }): void {
      api.modalMounts.push(this.open);
    },
    template: '<div data-testid="ProductionTaskCard" />'
  }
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
  api.modalMounts.length = 0;
  api.stock.mockReset().mockResolvedValue([]);
  api.shipments.mockReset().mockResolvedValue([]);
  api.tasks.mockReset().mockResolvedValue([
    { id: 10, productionOperationPosId: null, quantity: 99 },
    { id: 91, productionOperationPosId: 71, quantity: 5 },
    { id: 92, productionOperationPosId: 72, quantity: 2 }
  ]);
});

describe('Единый контекст ПЗ при открытии производственного пути', () => {
  it('сначала монтирует закрытую карточку ПЗ, затем запускает выезд при каждом открытии', async (): Promise<void> => {
    const wrapper = mountTasks(92);
    await flushPromises();
    for (const taskId of [91, 92]) {
      await wrapper
        .get(`[data-testid="OperationPathTasks-Task-${taskId}"] button`)
        .trigger('click');
      await flushPromises();
      const card = wrapper.getComponent({ name: 'ModalOneProductionTaskNew' });
      expect(api.modalMounts.at(-1)).toBe(false);
      expect(card.props()).toMatchObject({
        id: taskId,
        open: true,
        initialSplitEntityId: null
      });
      // Ссылка открывает карточку, сохраняя прежний выбор контекста пути.
      expect(
        wrapper.get('[data-testid="OperationPathTasks-Task-92"] input').element
      ).toHaveProperty('checked', true);
      card.vm.$emit('unmount-close');
      await flushPromises();
      expect(
        wrapper.findComponent({ name: 'ModalOneProductionTaskNew' }).exists()
      ).toBe(false);
    }
    expect(api.modalMounts).toEqual([false, false]);
  });

  it('не открывает карточку прежней сущности после перехода к другому пути', async (): Promise<void> => {
    const wrapper = mountTasks(92);
    await flushPromises();
    await wrapper
      .get('[data-testid="OperationPathTasks-Task-91"] button')
      .trigger('click');
    await wrapper.setProps({ entityId: 13 });
    await flushPromises();
    expect(
      wrapper.findComponent({ name: 'ModalOneProductionTaskNew' }).exists()
    ).toBe(false);
  });

  it.each(['tasks', 'stock', 'shipments'] as const)(
    'показывает все разделы вместе, даже если последним ответил %s',
    async (slowRequest): Promise<void> => {
      const responses = {
        tasks: [{ id: 91, productionOperationPosId: 71, quantity: 5 }],
        stock: [
          {
            id: 1,
            count_shipments: 4,
            count_create: 0,
            stock_order: { id: 31 }
          }
        ],
        shipments: [
          {
            id: 41,
            shipmentNumber: 'ЗП-41',
            needForOrder: 5,
            deficitForOrder: 0
          }
        ]
      };
      api.tasks.mockResolvedValue(responses.tasks);
      api.stock.mockResolvedValue(responses.stock);
      api.shipments.mockResolvedValue(responses.shipments);
      let finishRequest!: (rows: object[]) => void;
      api[slowRequest].mockReturnValueOnce(
        new Promise<object[]>(resolve => {
          finishRequest = resolve;
        })
      );
      const wrapper = mountTasks(91);
      await flushPromises();
      expect(wrapper.attributes('aria-busy')).toBe('true');
      expect(
        wrapper.findAll('[data-testid="OperationPathOrders-SkeletonRow"]')
      ).toHaveLength(6);
      expect(
        wrapper.find('[data-testid="OperationPathTasks-Task-91"]').exists()
      ).toBe(false);
      expect(wrapper.find('.operation-path-orders__number').exists()).toBe(
        false
      );
      expect(
        wrapper.find('[data-testid="OperationPathOrders-Stock-Total"]').exists()
      ).toBe(false);

      finishRequest(responses[slowRequest]);
      await flushPromises();
      expect(wrapper.attributes('aria-busy')).toBe('false');
      expect(
        wrapper.find('[data-testid="OperationPathTasks-Task-91"]').exists()
      ).toBe(true);
      expect(
        wrapper.find('[data-testid="OperationPathOrders-Stock-1"]').exists()
      ).toBe(true);
      expect(
        wrapper.find('[data-testid="OperationPathOrders-Shipment-41"]').exists()
      ).toBe(true);
      expect(
        wrapper.get('[data-testid="OperationPathOrders-Stock-Total"]').text()
      ).toBe('4');
    }
  );

  it('после изменения заказа запускает запросы вместе и уведомляет путь после всех ответов', async (): Promise<void> => {
    const wrapper = mountTasks(91);
    await flushPromises();
    let finishStock!: (rows: object[]) => void;
    api.stock.mockReturnValueOnce(
      new Promise<object[]>(resolve => {
        finishStock = resolve;
      })
    );
    wrapper.getComponent(OperationPathOrders).vm.$emit('unmount-refresh');
    // Запросы должны стартовать до ответа ПЗ, без промежуточного показа разделов.
    expect(api.tasks).toHaveBeenCalledTimes(2);
    expect(api.stock).toHaveBeenCalledTimes(2);
    expect(api.shipments).toHaveBeenCalledTimes(2);
    await flushPromises();
    expect(wrapper.attributes('aria-busy')).toBe('true');
    expect(
      wrapper.find('[data-testid="OperationPathTasks-Task-91"]').exists()
    ).toBe(false);
    expect(wrapper.emitted('unmount-refresh')).toBeUndefined();
    finishStock([]);
    await flushPromises();
    expect(wrapper.attributes('aria-busy')).toBe('false');
    expect(wrapper.emitted('unmount-refresh')).toHaveLength(1);
    expect(wrapper.emitted('unmount-select')?.at(-1)).toEqual([
      expect.objectContaining({ id: 91 })
    ]);
  });

  it('без входного ПЗ выбирает общий контекст заказов склада', async (): Promise<void> => {
    const wrapper = mountTasks();
    expect(wrapper.attributes('aria-busy')).toBe('true');
    expect(
      wrapper.findAll('[data-testid="OperationPathOrders-SkeletonRow"]')
    ).toHaveLength(6);
    await flushPromises();
    expect(
      wrapper.findAll('[data-testid="OperationPathOrders-SkeletonRow"]')
    ).toHaveLength(0);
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
