import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { flushPromises, mount, type VueWrapper } from '@vue/test-utils';
import { ConflictError } from '@pksep/reqi';
import type { TShipmentWithReadyToShipQuantity } from '@/components/IssueShipment/interface/ready-to-ship-quantity';
import type { IReadyToShipQuantityResponse } from '@/api/interface/ready-to-ship-quantity';
import type { IReadyToShipQuantityAvailability } from '@/api/interface/ready-to-ship-quantity';
import { showMessage } from '@/utils/';
import { DateMethods, statusShipment } from '@pksep/zod-shared';
import ModalReadyToShipQuantity from '@/components/IssueShipment/ModalReadyToShipQuantity.vue';
import ShipmentsIssuePullTable from '@/components/IssueShipment/ShipmentsIssuePullTable.vue';

const api = vi.hoisted(() => ({
  fetchShipmentsPagination: vi.fn(),
  fetchUpdateReadyToShipStatus: vi.fn(),
  fetchOneShipment: vi.fn(),
  fetchSetWarehouseReadinessDate: vi.fn(),
  fetchSetReadyToShipQuantity: vi.fn(),
  fetchReadyToShipQuantityAvailability: vi.fn()
}));

vi.mock('@/api/shipments', () => ({ default: () => api }));
vi.mock('@/api/assemble', () => ({
  default: () => ({ fetchAssembleByIzdId: vi.fn() })
}));
vi.mock('@/stores/shipments', () => ({
  useShipmentStore: () => ({ getShipments: [] })
}));
vi.mock('@/utils/', () => ({ showMessage: vi.fn() }));
vi.mock('@/utils', () => ({ showMessage: vi.fn() }));

const wrappers: VueWrapper[] = [];
beforeEach((): void => {
  vi.clearAllMocks();
  api.fetchSetReadyToShipQuantity.mockResolvedValue({
    id: 1,
    ready_to_ship_quantity: 2
  });
});
afterEach(() => wrappers.splice(0).forEach(wrapper => wrapper.unmount()));

/** Создаёт строку с текущей потребностью и свободным складским остатком. */
function shipment(
  id: number,
  status: string,
  extra: Partial<TShipmentWithReadyToShipQuantity> = {}
): TShipmentWithReadyToShipQuantity {
  return {
    id,
    status,
    ban: false,
    bron: false,
    is_custom_product: false,
    description: '',
    buyerId: 1,
    manager_id: 1,
    number_order: `Заказ ${id}`,
    kol: 5,
    date_order: new Date('2026-10-01T12:00:00Z'),
    date_shipments: new Date('2026-11-01T12:00:00Z'),
    productId: 1,
    lvl_complectation: 0,
    warehouse_readiness_date: null,
    productionDelay: 0,
    product: { id: 1, quantity: 8, name: 'Изделие', articl: 'А-1' },
    base: '',
    ...extra
  };
}

/** Монтирует реальную таблицу и форму, заменяя только несвязанные ячейки. */
async function table(
  rows: TShipmentWithReadyToShipQuantity[],
  isSclad = true
): Promise<VueWrapper> {
  api.fetchReadyToShipQuantityAvailability.mockImplementation(
    async (id: number): Promise<IReadyToShipQuantityAvailability> => {
      const row = rows.find(shipment => shipment.id === id);
      if (!row) throw new Error('Unknown shipment');
      const otherAssignments = rows
        .filter(
          other =>
            other.id !== id &&
            other.productId === row.productId &&
            other.status === statusShipment.readyToShip
        )
        .reduce((sum, other) => sum + (other.ready_to_ship_quantity ?? 0), 0);

      return {
        id,
        kol: row.kol,
        status: row.status,
        ready_to_ship_quantity: row.ready_to_ship_quantity ?? null,
        freeQuantity: Math.max(
          0,
          Number(row.product?.quantity ?? 0) - otherAssignments
        ),
        availableQuantity: Math.max(
          0,
          Math.min(
            row.kol,
            Number(row.product?.quantity ?? 0) - otherAssignments
          )
        )
      };
    }
  );
  api.fetchUpdateReadyToShipStatus.mockImplementation(
    async (id: number, ready: boolean) => {
      const row = rows.find(item => item.id === id);
      if (!row) throw new Error('Unknown shipment');
      const current = await api.fetchReadyToShipQuantityAvailability(id);
      const status =
        ready && current.availableQuantity > 0
          ? statusShipment.readyToShip
          : new DateMethods().dayFrom(null, row.date_shipments) < 1
            ? statusShipment.overbue
            : statusShipment.order;

      return {
        id,
        status,
        ready_to_ship_quantity:
          status === statusShipment.readyToShip
            ? row.ready_to_ship_quantity ?? null
            : row.ready_to_ship_quantity == null
              ? null
              : 0,
        available_ready_to_ship_quantity: current.availableQuantity
      };
    }
  );
  const wrapper = mount(ShipmentsIssuePullTable, {
    attachTo: document.body,
    props: { shipments: rows, isSclad, dataTestid: 'Check' },
    global: {
      renderStubDefaultSlot: true,
      directives: { 'permission-disabled': {}, 'number-colored': {} },
      stubs: {
        YTable: {
          template:
            '<table><thead><slot name="head" /></thead><tbody><slot name="body" /></tbody></table>'
        },
        YTableRow: { template: '<tr><slot /></tr>' },
        YHeadTableRow: { template: '<tr><slot /></tr>' },
        YTableTh: { template: '<th><slot /></th>' },
        YTableTd: { template: '<td><slot /></td>' },
        YButton: false,
        YBadges: true,
        YFilterTag: true,
        TableNameCell: true,
        TableProgressCell: true,
        TableThSort: { template: '<th><slot /></th>' },
        PlannedDateLink: true,
        ActionPopover: true,
        ModalDescription: true,
        ModalOpenFile: true,
        ModalShipmentComplect: true,
        ModalShipments: true,
        ModalAddWaybill: true,
        ModalProduct: true,
        ModalCompany: true,
        ModalComments: true,
        ModalOperationPath: true,
        ModalWorkersForIzd: true,
        ModalReadyToShipQuantity: false
      }
    }
  });
  wrappers.push(wrapper);
  await flushPromises();
  return wrapper;
}

describe('складская колонка готового количества', () => {
  it('показывает прочерк, кнопку или число и располагается после статуса', async (): Promise<void> => {
    const wrapper = await table([
      shipment(1, statusShipment.order, { ready_to_ship_quantity: 2 }),
      shipment(2, statusShipment.readyToShip),
      shipment(3, statusShipment.readyToShip, { ready_to_ship_quantity: 2 }),
      shipment(4, statusShipment.overbue)
    ]);
    expect(
      wrapper.get('[data-testid="Check-Tbody-ReadyToShipQuantity1"]').text()
    ).toBe('-');
    expect(
      wrapper.get('[data-testid="Check-Tbody-ReadyToShipQuantity2"]').text()
    ).toBe('Добавить');
    expect(
      wrapper.get('[data-testid="Check-ReadyToShipQuantity-Edit3"]').text()
    ).toBe('2');
    expect(
      wrapper.get('[data-testid="Check-Tbody-ReadyToShipQuantity4"]').text()
    ).toBe('-');
    const header = wrapper.get('[data-testid="Check-Thead-Status"]').element;
    expect(header.nextElementSibling.textContent.trim()).toBe(
      'Кол-во готовое к отгрузке'
    );
    expect(
      wrapper
        .get('[data-testid="Check-Tbody-Total-Result"]')
        .attributes('colspan')
    ).toBe('21');
  });

  it('сохраняет количество через API, открывает его повторно и отменяет черновик', async (): Promise<void> => {
    const wrapper = await table([shipment(1, statusShipment.readyToShip)]);
    await wrapper
      .get('[data-testid="Check-ReadyToShipQuantity-Add1"]')
      .trigger('click');
    await flushPromises();
    let modal = wrapper.getComponent(ModalReadyToShipQuantity);
    expect(modal.props('availableQuantity')).toBe(5);
    expect(wrapper.emitted('unmount')).toBeUndefined();
    const input =
      '[data-testid="Check-ModalReadyToShipQuantity-Quantity-Input"]';
    const submit = '[data-testid="Check-ModalReadyToShipQuantity-Submit"]';
    expect(modal.get(input).element.value).toBe('0');
    expect(modal.get(submit).attributes('disabled')).toBeDefined();
    await modal.get(input).setValue('2');
    await modal.get(submit).trigger('click');
    await flushPromises();
    expect(wrapper.findComponent(ModalReadyToShipQuantity).exists()).toBe(
      false
    );
    expect(
      wrapper.get('[data-testid="Check-ReadyToShipQuantity-Edit1"]').text()
    ).toBe('2');
    await wrapper
      .get('[data-testid="Check-ReadyToShipQuantity-Edit1"]')
      .trigger('click');
    await flushPromises();
    modal = wrapper.getComponent(ModalReadyToShipQuantity);
    expect(modal.get(input).element.value).toBe('2');
    await modal.get(input).setValue('4');
    await modal
      .get('[data-testid="Check-ModalReadyToShipQuantity-Cancel"]')
      .trigger('click');
    expect(
      wrapper.get('[data-testid="Check-ReadyToShipQuantity-Edit1"]').text()
    ).toBe('2');
    expect(api.fetchSetReadyToShipQuantity).toHaveBeenCalledTimes(1);
    expect(api.fetchSetReadyToShipQuantity).toHaveBeenCalledWith(1, 2);
    expect(api.fetchUpdateReadyToShipStatus).not.toHaveBeenCalled();
  });

  it('показывает 2 для пресса ПГ45ЭЭАПФ как в ModalShComlit и не меняет другие таблицы', async (): Promise<void> => {
    const wrapper = await table([
      shipment(1, statusShipment.readyToShip, {
        kol: 10,
        product: {
          quantity: 2,
          in_kit: 2,
          name: 'Пресс ПГ45ЭЭАПФ Умный пресс для закалки дисков для ПО Агротех'
        }
      })
    ]);
    await wrapper
      .get('[data-testid="Check-ReadyToShipQuantity-Add1"]')
      .trigger('click');
    await flushPromises();
    expect(
      wrapper.getComponent(ModalReadyToShipQuantity).props('availableQuantity')
    ).toBe(2);
    const other = await table([shipment(2, statusShipment.readyToShip)], false);
    expect(
      other.find('[data-testid="Check-Thead-ReadyToShipQuantity"]').exists()
    ).toBe(false);
    expect(
      other
        .get('[data-testid="Check-Tbody-Total-Result"]')
        .attributes('colspan')
    ).toBe('20');
  });
  it('блокирует повторную отправку и закрытие до ответа сервера', async (): Promise<void> => {
    let finishSave!: (response: IReadyToShipQuantityResponse) => void;
    api.fetchSetReadyToShipQuantity.mockImplementationOnce(
      () =>
        new Promise<IReadyToShipQuantityResponse>(resolve => {
          finishSave = resolve;
        })
    );
    const wrapper = await table([shipment(1, statusShipment.readyToShip)]);
    await wrapper
      .get('[data-testid="Check-ReadyToShipQuantity-Add1"]')
      .trigger('click');
    await flushPromises();
    const modal = wrapper.getComponent(ModalReadyToShipQuantity);
    await modal
      .get('[data-testid="Check-ModalReadyToShipQuantity-Quantity-Input"]')
      .setValue('3');
    await modal
      .get('[data-testid="Check-ModalReadyToShipQuantity-Submit"]')
      .trigger('click');
    expect(modal.props('submitting')).toBe(true);
    expect(
      modal
        .get('[data-testid="Check-ModalReadyToShipQuantity-Cancel"]')
        .attributes('disabled')
    ).toBeDefined();
    expect(
      modal
        .get('[data-testid="Check-ModalReadyToShipQuantity-Quantity"]')
        .attributes('disabled')
    ).toBeDefined();
    await modal
      .get('[data-testid="Check-ModalReadyToShipQuantity-Submit"]')
      .trigger('click');
    await modal.get('dialog').trigger('cancel');
    modal.vm.$emit('unmount-close');
    expect(wrapper.findComponent(ModalReadyToShipQuantity).exists()).toBe(true);
    expect(
      wrapper.get('[data-testid="Check-ReadyToShipQuantity-Add1"]').exists()
    ).toBe(true);
    expect(api.fetchSetReadyToShipQuantity).toHaveBeenCalledTimes(1);
    expect(api.fetchSetReadyToShipQuantity).toHaveBeenCalledWith(1, 3);
    finishSave({ id: 1, ready_to_ship_quantity: 2 });
    await flushPromises();
    expect(wrapper.findComponent(ModalReadyToShipQuantity).exists()).toBe(
      false
    );
    expect(
      wrapper.get('[data-testid="Check-ReadyToShipQuantity-Edit1"]').text()
    ).toBe('2');
  });

  it('сохраняет прежнее число и черновик при ошибке сервера и позволяет повторить', async (): Promise<void> => {
    api.fetchSetReadyToShipQuantity.mockRejectedValueOnce(
      new ConflictError('Недостаточно свободных изделий')
    );
    const wrapper = await table([
      shipment(1, statusShipment.readyToShip, { ready_to_ship_quantity: 1 })
    ]);
    await wrapper
      .get('[data-testid="Check-ReadyToShipQuantity-Edit1"]')
      .trigger('click');
    await flushPromises();
    const modal = wrapper.getComponent(ModalReadyToShipQuantity);
    const input = modal.get(
      '[data-testid="Check-ModalReadyToShipQuantity-Quantity-Input"]'
    );
    await input.setValue('2');
    await modal
      .get('[data-testid="Check-ModalReadyToShipQuantity-Submit"]')
      .trigger('click');
    await flushPromises();
    expect(
      wrapper.get('[data-testid="Check-ReadyToShipQuantity-Edit1"]').text()
    ).toBe('1');
    expect(modal.props('submitting')).toBe(false);
    expect((input.element as HTMLInputElement).value).toBe('2');
    expect(showMessage).toHaveBeenCalledWith(
      '',
      'Недостаточно свободных изделий',
      'e'
    );
    await modal
      .get('[data-testid="Check-ModalReadyToShipQuantity-Submit"]')
      .trigger('click');
    await flushPromises();
    expect(
      wrapper.get('[data-testid="Check-ReadyToShipQuantity-Edit1"]').text()
    ).toBe('2');
    expect(wrapper.findComponent(ModalReadyToShipQuantity).exists()).toBe(
      false
    );
  });

  it('не допускает выбор при отсутствии свободного количества', async (): Promise<void> => {
    const wrapper = await table([
      shipment(1, statusShipment.readyToShip, {
        product: { quantity: 0, in_kit: 7 }
      })
    ]);
    await wrapper
      .get('[data-testid="Check-ReadyToShipQuantity-Add1"]')
      .trigger('click');
    await flushPromises();
    expect(wrapper.findComponent(ModalReadyToShipQuantity).exists()).toBe(
      false
    );
    expect(
      wrapper.get('[data-testid="Check-Tbody-ReadyToShipQuantity1"]').text()
    ).toBe('-');
    expect(api.fetchUpdateReadyToShipStatus).toHaveBeenCalledWith(1, false);
    expect(api.fetchSetReadyToShipQuantity).not.toHaveBeenCalled();
  });

  it('blocks the selector when stock is occupied by other orders and keeps an own allocation editable', async (): Promise<void> => {
    const wrapper = await table([
      shipment(1, statusShipment.order, {
        available_ready_to_ship_quantity: 0,
        product: { quantity: 2 }
      }),
      shipment(2, statusShipment.readyToShip, {
        ready_to_ship_quantity: 1,
        available_ready_to_ship_quantity: 1,
        product: { quantity: 2 }
      })
    ]);
    expect(
      wrapper
        .get('[data-testid="Check-Tbody-Status1"]')
        .findComponent({ name: 'YFilterTag' })
        .exists()
    ).toBe(false);
    expect(
      wrapper
        .get('[data-testid="Check-Tbody-Status2"]')
        .findComponent({ name: 'YFilterTag' })
        .exists()
    ).toBe(true);
  });

  it('uses the actual fallback status when availability disappears before the request', async (): Promise<void> => {
    const wrapper = await table([
      shipment(1, statusShipment.overbue, {
        available_ready_to_ship_quantity: 1
      })
    ]);
    api.fetchReadyToShipQuantityAvailability.mockResolvedValue({
      id: 1,
      kol: 5,
      status: statusShipment.overbue,
      ready_to_ship_quantity: null,
      freeQuantity: 0,
      availableQuantity: 0
    });
    const selector = wrapper
      .get('[data-testid="Check-Tbody-Status1"]')
      .getComponent({ name: 'YFilterTag' });
    selector.vm.$emit('change', [statusShipment.readyToShip]);
    await flushPromises();
    expect(api.fetchUpdateReadyToShipStatus).toHaveBeenCalledWith(1, true);
    expect(
      wrapper
        .get('[data-testid="Check-Tbody-Status1"]')
        .findComponent({ name: 'YFilterTag' })
        .exists()
    ).toBe(false);
    expect(
      wrapper.get('[data-testid="Check-Tbody-ReadyToShipQuantity1"]').text()
    ).toBe('-');
    expect(showMessage).toHaveBeenCalledWith(
      '',
      'Нет доступного количества для прикрепления к заказу',
      'w'
    );
  });

  it('resets an empty readiness and blocks another order after all stock is assigned', async (): Promise<void> => {
    const wrapper = await table([
      shipment(1, statusShipment.readyToShip, {
        product: { quantity: 2 },
        available_ready_to_ship_quantity: 2
      }),
      shipment(2, statusShipment.readyToShip, {
        product: { quantity: 2 },
        available_ready_to_ship_quantity: 2
      })
    ]);
    await wrapper
      .get('[data-testid="Check-ReadyToShipQuantity-Add1"]')
      .trigger('click');
    await flushPromises();
    const modal = wrapper.getComponent(ModalReadyToShipQuantity);
    await modal
      .get('[data-testid="Check-ModalReadyToShipQuantity-Quantity-Input"]')
      .setValue('2');
    await modal
      .get('[data-testid="Check-ModalReadyToShipQuantity-Submit"]')
      .trigger('click');
    await flushPromises();
    expect(
      wrapper.get('[data-testid="Check-ReadyToShipQuantity-Edit1"]').text()
    ).toBe('2');
    expect(
      wrapper.get('[data-testid="Check-Tbody-ReadyToShipQuantity2"]').text()
    ).toBe('-');
    expect(
      wrapper
        .get('[data-testid="Check-Tbody-Status2"]')
        .findComponent({ name: 'YFilterTag' })
        .exists()
    ).toBe(false);
    expect(api.fetchUpdateReadyToShipStatus).toHaveBeenCalledWith(2, false);
  });

  it('учитывает назначения другим ЗО вне текущей страницы', async (): Promise<void> => {
    const wrapper = await table([
      shipment(1, statusShipment.readyToShip, {
        kol: 2,
        product: { quantity: 2 }
      })
    ]);
    api.fetchReadyToShipQuantityAvailability.mockResolvedValueOnce({
      id: 1,
      kol: 2,
      status: statusShipment.readyToShip,
      ready_to_ship_quantity: null,
      freeQuantity: 1,
      availableQuantity: 1
    });
    await wrapper
      .get('[data-testid="Check-ReadyToShipQuantity-Add1"]')
      .trigger('click');
    await flushPromises();
    expect(api.fetchReadyToShipQuantityAvailability).toHaveBeenCalledWith(1);
    const modal = wrapper.getComponent(ModalReadyToShipQuantity);
    expect(modal.props('availableQuantity')).toBe(1);
    expect(
      modal
        .get('[data-testid="Check-ModalReadyToShipQuantity-Available"]')
        .text()
    ).toContain('1 шт');
  });

  it('распределяет остаток 2 как 1 + 1 и сохраняет собственное назначение доступным', async (): Promise<void> => {
    const wrapper = await table([
      shipment(1, statusShipment.readyToShip, {
        kol: 2,
        product: { quantity: 2 }
      }),
      shipment(2, statusShipment.readyToShip, {
        kol: 2,
        product: { quantity: 2 }
      })
    ]);
    await wrapper
      .get('[data-testid="Check-ReadyToShipQuantity-Add1"]')
      .trigger('click');
    await flushPromises();
    let modal = wrapper.getComponent(ModalReadyToShipQuantity);
    expect(modal.props('availableQuantity')).toBe(2);
    api.fetchSetReadyToShipQuantity.mockResolvedValueOnce({
      id: 1,
      ready_to_ship_quantity: 1
    });
    await modal
      .get('[data-testid="Check-ModalReadyToShipQuantity-Quantity-Input"]')
      .setValue('1');
    await modal
      .get('[data-testid="Check-ModalReadyToShipQuantity-Submit"]')
      .trigger('click');
    await flushPromises();
    await wrapper
      .get('[data-testid="Check-ReadyToShipQuantity-Add2"]')
      .trigger('click');
    await flushPromises();
    modal = wrapper.getComponent(ModalReadyToShipQuantity);
    expect(modal.props('availableQuantity')).toBe(1);
    api.fetchSetReadyToShipQuantity.mockResolvedValueOnce({
      id: 2,
      ready_to_ship_quantity: 1
    });
    await modal
      .get('[data-testid="Check-ModalReadyToShipQuantity-Quantity-Input"]')
      .setValue('1');
    await modal
      .get('[data-testid="Check-ModalReadyToShipQuantity-Submit"]')
      .trigger('click');
    await flushPromises();
    expect(
      wrapper.get('[data-testid="Check-ReadyToShipQuantity-Edit1"]').text()
    ).toBe('1');
    expect(
      wrapper.get('[data-testid="Check-ReadyToShipQuantity-Edit2"]').text()
    ).toBe('1');
    await wrapper
      .get('[data-testid="Check-ReadyToShipQuantity-Edit1"]')
      .trigger('click');
    await flushPromises();
    expect(
      wrapper.getComponent(ModalReadyToShipQuantity).props('availableQuantity')
    ).toBe(1);
  });

  it('блокирует ввод до загрузки и игнорирует поздний ответ закрытого окна', async (): Promise<void> => {
    const wrapper = await table([shipment(1, statusShipment.readyToShip)]);
    let resolveAvailability!: (value: IReadyToShipQuantityAvailability) => void;
    api.fetchReadyToShipQuantityAvailability.mockImplementationOnce(
      () =>
        new Promise<IReadyToShipQuantityAvailability>(resolve => {
          resolveAvailability = resolve;
        })
    );
    await wrapper
      .get('[data-testid="Check-ReadyToShipQuantity-Add1"]')
      .trigger('click');
    await flushPromises();
    const modal = wrapper.getComponent(ModalReadyToShipQuantity);
    expect(modal.props('loading')).toBe(true);
    expect(
      modal
        .get('[data-testid="Check-ModalReadyToShipQuantity-Submit"]')
        .attributes('disabled')
    ).toBeDefined();
    await modal
      .get('[data-testid="Check-ModalReadyToShipQuantity-Cancel"]')
      .trigger('click');
    await wrapper
      .get('[data-testid="Check-ReadyToShipQuantity-Add1"]')
      .trigger('click');
    await flushPromises();
    expect(
      wrapper.getComponent(ModalReadyToShipQuantity).props('availableQuantity')
    ).toBe(5);
    resolveAvailability({
      id: 1,
      kol: 1,
      status: statusShipment.order,
      ready_to_ship_quantity: 0,
      freeQuantity: 0,
      availableQuantity: 0
    });
    await flushPromises();
    expect(
      wrapper.getComponent(ModalReadyToShipQuantity).props('availableQuantity')
    ).toBe(5);
    expect(
      wrapper.get('[data-testid="Check-ReadyToShipQuantity-Add1"]').exists()
    ).toBe(true);
  });

  it('обновляет снятую сервером готовность и закрывает редактор', async (): Promise<void> => {
    const wrapper = await table([
      shipment(1, statusShipment.readyToShip, { ready_to_ship_quantity: 1 })
    ]);
    api.fetchReadyToShipQuantityAvailability.mockResolvedValueOnce({
      id: 1,
      kol: 2,
      status: statusShipment.order,
      ready_to_ship_quantity: 0,
      freeQuantity: 0,
      availableQuantity: 0
    });
    await wrapper
      .get('[data-testid="Check-ReadyToShipQuantity-Edit1"]')
      .trigger('click');
    await flushPromises();
    expect(wrapper.findComponent(ModalReadyToShipQuantity).exists()).toBe(
      false
    );
    expect(
      wrapper.get('[data-testid="Check-Tbody-ReadyToShipQuantity1"]').text()
    ).toBe('-');
  });

  it('при ошибке доступности не подставляет полный локальный остаток', async (): Promise<void> => {
    const wrapper = await table([shipment(1, statusShipment.readyToShip)]);
    api.fetchReadyToShipQuantityAvailability.mockRejectedValueOnce(
      new Error('Offline')
    );
    await wrapper
      .get('[data-testid="Check-ReadyToShipQuantity-Add1"]')
      .trigger('click');
    await flushPromises();
    expect(wrapper.findComponent(ModalReadyToShipQuantity).exists()).toBe(
      false
    );
    expect(api.fetchSetReadyToShipQuantity).not.toHaveBeenCalled();
    expect(showMessage).toHaveBeenCalledWith(
      '',
      'Не удалось загрузить доступное количество',
      'e'
    );
  });
});

describe('модальное окно количества', () => {
  it('открывается по центру, ограничивает ввод и блокирует ноль', async (): Promise<void> => {
    const wrapper = mount(ModalReadyToShipQuantity, {
      attachTo: document.body,
      props: { open: true, availableQuantity: 5 }
    });
    wrappers.push(wrapper);
    await flushPromises();
    expect(wrapper.get('dialog').classes()).toContain('modal-yui-kit_center');
    expect(
      wrapper.get('[data-testid="ModalReadyToShipQuantity-Available"]').text()
    ).toContain('5 шт');
    const input = wrapper.get(
      '[data-testid="ModalReadyToShipQuantity-Quantity-Input"]'
    );
    const submit = wrapper.get(
      '[data-testid="ModalReadyToShipQuantity-Submit"]'
    );
    expect(submit.attributes('disabled')).toBeDefined();
    await input.setValue('9');
    await input.trigger('blur');
    expect(Number(input.element.value)).toBeLessThanOrEqual(5);
    await input.setValue('3');
    await submit.trigger('click');
    expect(wrapper.emitted('unmount-submit')).toEqual([[3]]);
  });
});
