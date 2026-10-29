import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { enableAutoUnmount, flushPromises, mount } from '@vue/test-utils';
import { EntityTypes } from '@pksep/zod-shared';
import OperationPathOrders from '@/components/ProductionTask/OperationPathOrders.vue';

const api = vi.hoisted(() => ({
  stock: vi.fn(),
  shipments: vi.fn(),
  allowed: true
}));
vi.mock('@/api/stock-order', () => ({
  default: (): object => ({ fetchStockOrdersByObjectId: api.stock })
}));
vi.mock('@/api/shipments', () => ({
  default: (): object => ({ fetchGetShipmentItemsByEntity: api.shipments })
}));
vi.mock('@/stores/permissions', () => ({
  usePermissionsStore: (): object => ({
    canRequirement: (): boolean => api.allowed
  })
}));
vi.mock('@/components/Sclad/ModalWorker.vue', () => ({
  __esModule: true,
  default: {
    name: 'ModalWorker',
    props: ['stockOrderId', 'open'],
    emits: ['unmount-close'],
    template: '<div />'
  }
}));
vi.mock('@/components/IssueShipment/ModalShipments.vue', () => ({
  __esModule: true,
  default: {
    name: 'ModalShipments',
    props: ['idShipments', 'open'],
    emits: ['unmount-close'],
    template: '<div />'
  }
}));
enableAutoUnmount(afterEach);

/** Монтирует настоящий блок заказов без записи в ERP. */
const mountOrders = (): ReturnType<typeof mount> =>
  mount(OperationPathOrders, {
    props: { entityId: 12, entityType: EntityTypes.cbed },
    global: { stubs: { MiniLoader: true, teleport: true } }
  });

beforeEach((): void => {
  api.allowed = true;
  api.stock.mockReset().mockResolvedValue([]);
  api.shipments.mockReset().mockResolvedValue([]);
});

describe('Заказы в производственном пути', () => {
  it('суммирует только видимые ЗС и обновляет сумму после перечитывания', async (): Promise<void> => {
    api.stock.mockResolvedValue([
      { id: 1, count_shipments: 5, count_create: 0, stock_order: { id: 31 } },
      { id: 2, count_shipments: 12, count_create: 12, stock_order: { id: 32 } },
      {
        id: 3,
        count_shipments: 99,
        count_create: 0,
        stock_order: { ban: true }
      }
    ]);
    api.shipments.mockResolvedValue([
      { id: 4, needForOrder: 50, deficitForOrder: -50 }
    ]);
    const wrapper = mountOrders();
    await flushPromises();
    expect(wrapper.text()).toContain('Заказы склада (17)');
    expect(
      wrapper.get('[data-testid="OperationPathOrders-Stock-Total"]').text()
    ).toBe('17');
    expect(
      wrapper.find('[data-testid="OperationPathOrders-Stock-3"]').exists()
    ).toBe(false);
    api.stock.mockResolvedValue([
      { id: 1, count_shipments: 8, count_create: 0, stock_order: { id: 31 } }
    ]);
    await wrapper.vm.refresh();
    expect(
      wrapper.get('[data-testid="OperationPathOrders-Stock-Total"]').text()
    ).toBe('8');
    await wrapper.setProps({ entityId: 99 });
    api.stock.mockResolvedValue([]);
    await wrapper.vm.refresh();
    expect(
      wrapper.get('[data-testid="OperationPathOrders-Stock-Total"]').text()
    ).toBe('0');
  });

  it('выбирает общий контекст флажком заголовка, не открывая карточки заказов', async (): Promise<void> => {
    const wrapper = mountOrders();
    await flushPromises();
    const selector = '[data-testid="OperationPathOrders-Stock-Select"]';
    expect(wrapper.get(selector).element).toHaveProperty('checked', true);
    await wrapper.setProps({ productionTaskId: 91 });
    expect(wrapper.get(selector).element).toHaveProperty('checked', false);
    await wrapper.get(selector).trigger('click');
    expect(wrapper.emitted('unmount-select-stock')).toEqual([[]]);
    expect(wrapper.findComponent({ name: 'ModalWorker' }).exists()).toBe(false);
    expect(wrapper.findAll('input')).toHaveLength(1);
  });

  it('показывает фактическую готовность, не выводя её из плановой даты', async (): Promise<void> => {
    api.stock.mockResolvedValue([
      {
        id: 1,
        count_shipments: 5,
        count_create: 5,
        warehouse_readiness_date: null,
        stock_order: { number_order: 'ЗС1', date_order: '2026-10-03' }
      },
      {
        id: 2,
        count_shipments: 5,
        count_create: 4,
        warehouse_readiness_date: '2020-01-01',
        stock_order: { number_order: 'ЗС2' }
      }
    ]);
    api.shipments.mockResolvedValue([
      { id: 3, shipmentNumber: 'ОТ1', needForOrder: 5, deficitForOrder: 0 },
      { id: 4, shipmentNumber: 'ОТ2', needForOrder: 5, deficitForOrder: -1 }
    ]);
    const wrapper = mountOrders();
    await flushPromises();
    expect(wrapper.text()).toContain('Заказы склада');
    expect(wrapper.text()).toContain('Заказы покупателей');
    expect(
      wrapper.get('[data-testid="OperationPathOrders-Stock-1"]').text()
    ).toContain('03.10.2026');
    expect(
      wrapper.get('[data-testid="OperationPathOrders-Stock-1"]').findAll('td')
    ).toHaveLength(8);
    expect(
      wrapper
        .get('[data-testid="OperationPathOrders-Stock-1"] input')
        .attributes('disabled')
    ).toBeDefined();
    expect(
      wrapper.get('[data-testid="OperationPathOrders-Stock-1"]').text()
    ).toContain('Готово');
    expect(
      wrapper.get('[data-testid="OperationPathOrders-Stock-2"]').text()
    ).toContain('Не готово');
    expect(
      wrapper.get('[data-testid="OperationPathOrders-Shipment-3"]').text()
    ).toContain('Готово');
    expect(
      wrapper.get('[data-testid="OperationPathOrders-Shipment-4"]').text()
    ).toContain('Не готово');
  });

  it('сохраняет дефицит ЗП детали 111.01-19.01.01 и перечитывает готовность', async (): Promise<void> => {
    api.shipments.mockResolvedValue([
      {
        id: 5015,
        shipmentNumber: '26-5015/0',
        needForOrder: 10,
        deficitForOrder: 0
      },
      {
        id: 5040,
        shipmentNumber: '26-5040/0',
        needForOrder: 2,
        deficitForOrder: 0
      },
      {
        id: 5056,
        shipmentNumber: '26-5056/0',
        needForOrder: 4,
        deficitForOrder: 0
      },
      {
        id: 50754,
        shipmentNumber: '26-5075/4',
        needForOrder: 16,
        deficitForOrder: -16
      },
      {
        id: 50752,
        shipmentNumber: '26-5075/2',
        needForOrder: 8,
        deficitForOrder: -8
      }
    ]);
    const wrapper = mountOrders();
    await wrapper.setProps({ entityType: EntityTypes.detal });
    await flushPromises();

    // Покрытые заказы остаются готовыми, отрицательный остаток означает дефицит.
    for (const id of [5015, 5040, 5056]) {
      expect(
        wrapper
          .get(
            `[data-testid="OperationPathOrders-Shipment-${id}"] .operation-path-tasks__status`
          )
          .text()
      ).toBe('Готово');
    }
    for (const id of [50754, 50752]) {
      expect(
        wrapper
          .get(
            `[data-testid="OperationPathOrders-Shipment-${id}"] .operation-path-tasks__status`
          )
          .text()
      ).toBe('Не готово');
    }

    // Повторное чтение после изменения заказа должно обновить статус строки.
    api.shipments.mockResolvedValue([
      {
        id: 50754,
        shipmentNumber: '26-5075/4',
        needForOrder: 16,
        deficitForOrder: 0
      }
    ]);
    await wrapper.vm.refresh();
    await flushPromises();
    expect(
      wrapper
        .get(
          '[data-testid="OperationPathOrders-Shipment-50754"] .operation-path-tasks__status'
        )
        .text()
    ).toBe('Готово');
  });

  it('игнорирует ответ предыдущей сущности', async (): Promise<void> => {
    let resolveOld!: (value: object[]) => void;
    api.stock.mockImplementationOnce(
      () =>
        new Promise<object[]>(resolve => {
          resolveOld = resolve;
        })
    );
    const wrapper = mountOrders();
    await wrapper.setProps({ entityId: 99 });
    await flushPromises();
    resolveOld([
      {
        id: 1,
        count_shipments: 5,
        count_create: 5,
        stock_order: { number_order: 'СТАРЫЙ' }
      }
    ]);
    await flushPromises();
    expect(wrapper.text()).not.toContain('СТАРЫЙ');
    expect(api.stock).toHaveBeenLastCalledWith(99, 'cbed');
  });

  it('сохраняет доступные строки при ошибке второго раздела', async (): Promise<void> => {
    api.stock.mockRejectedValue(new Error('offline'));
    api.shipments.mockResolvedValue([
      {
        id: 3,
        shipmentNumber: 'Доступный',
        needForOrder: 1,
        deficitForOrder: 0
      }
    ]);
    const wrapper = mountOrders();
    await flushPromises();
    expect(wrapper.text()).toContain('Доступный');
    expect(wrapper.text()).toContain('Повторить загрузку заказов');
  });

  it('не запрашивает разделы без права просмотра', async (): Promise<void> => {
    api.allowed = false;
    mountOrders();
    await flushPromises();
    expect(api.stock).not.toHaveBeenCalled();
    expect(api.shipments).not.toHaveBeenCalled();
  });

  it('открывает карточки заказов по их id, а после закрытия запрашивает обновление пути', async (): Promise<void> => {
    api.stock.mockResolvedValue([
      {
        id: 1,
        count_shipments: 5,
        count_create: 0,
        stock_order: { id: 31, number_order: 'ЗС-31' }
      }
    ]);
    api.shipments.mockResolvedValue([
      { id: 41, shipmentNumber: 'ЗП-41', needForOrder: 5, deficitForOrder: 0 }
    ]);
    const wrapper = mountOrders();
    await flushPromises();
    await wrapper
      .get('[data-testid="OperationPathOrders-Stock-1"] button')
      .trigger('click');
    await flushPromises();
    const stock = wrapper.getComponent({ name: 'ModalWorker' });
    expect(stock.props('stockOrderId')).toBe(31);
    stock.vm.$emit('unmount-close');
    await flushPromises();
    expect(wrapper.emitted('unmount-refresh')).toHaveLength(1);
    await wrapper
      .get('[data-testid="OperationPathOrders-Shipment-41"] button')
      .trigger('click');
    await flushPromises();
    expect(
      wrapper.getComponent({ name: 'ModalShipments' }).props('idShipments')
    ).toBe(41);
    await wrapper.setProps({ entityId: 99 });
    expect(wrapper.findComponent({ name: 'ModalShipments' }).exists()).toBe(
      false
    );
  });
});
