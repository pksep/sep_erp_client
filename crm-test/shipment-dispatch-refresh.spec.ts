import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { flushPromises, mount, type VueWrapper } from '@vue/test-utils';
import { statusShipment } from '@pksep/zod-shared';
import IssueToPull from '@/views/Sclad/IssueToPull/IssueToPull.vue';
import ModalShComlit from '@/components/Sclad/IssueToPull/ModalShComlit.vue';
import ShipmentsTableBlock from '@/components/IssueShipment/ShipmentsTableBlock.vue';
import type { TShipmentWithReadyToShipQuantity } from '@/components/IssueShipment/interface/ready-to-ship-quantity';

const api = vi.hoisted(() => ({
  fetchShipmentsPagination: vi.fn(),
  fetchAllShipmentsById: vi.fn(),
  fetchReadyToShipQuantityAvailability: vi.fn(),
  fetchCreateShComplit: vi.fn(),
  fetchOneCompany: vi.fn()
}));

vi.mock('@/api/shipments', () => ({ default: () => api }));
vi.mock('@/stores/shipments', () => ({ useShipmentStore: () => api }));
vi.mock('@/api/company', () => ({ default: () => api }));
vi.mock('@/api/assemble', () => ({
  default: () => ({ fetchAssembleByIzdId: vi.fn() })
}));
vi.mock('@/stores/users', () => ({
  useUsersStore: () => ({ getUsers: [], getAllUsers: vi.fn() })
}));
vi.mock('@/stores/permissions', () => ({
  usePermissionsStore: () => ({ can: () => true, canRequirement: () => true })
}));
vi.mock('@/extensions/filters/use-filter', () => ({
  default: () => ({ setQueries: vi.fn() })
}));
vi.mock('vue-router', () => ({ useRouter: () => ({ resolve: vi.fn() }) }));
vi.mock('@/utils', () => ({
  showMessage: vi.fn(),
  toShortText: (text: string): string => text,
  unwrapTitle: (): [] => [],
  isAbortError: (): boolean => false
}));
vi.mock('@/components/Users/ModalListUser', () => ({ default: {} }));
vi.mock('@/components/BaseBuyer/ModalListBuyer.vue', () => ({ default: {} }));
vi.mock('@/components/Company/ModalCompany.vue', () => ({ default: {} }));
vi.mock('@/components/BaseProduct/ModalProduct.vue', () => ({ default: {} }));
vi.mock('@/components/FileBase/ModalOpenFile.vue', () => ({ default: {} }));
vi.mock('@/components/IssueShipment/ModalComplect.vue', () => ({
  default: {}
}));
vi.mock('@/components/IssueShipment/ModalShipments.vue', () => ({
  default: { name: 'ModalShipments', template: '<div />' }
}));
vi.mock('@/components/FileBase/AttachFileComponent.vue', () => ({
  default: {}
}));
vi.mock('@/components/Sclad/ModalShComplitList.vue', () => ({ default: {} }));
vi.mock('@/components/ExcelExport/HtmlTablePrintControl.vue', () => ({
  default: {}
}));
vi.mock('@/components/ExcelExport/TableExcelExportControl.vue', () => ({
  default: {}
}));

const wrappers: VueWrapper[] = [];
const productionTime = { totalTime: 0, assembleTime: 0, metaloworkingTime: 0 };
let order: TShipmentWithReadyToShipQuantity;

beforeEach((): void => {
  vi.resetAllMocks();
  order = {
    id: 17,
    productId: 1,
    status: statusShipment.readyToShip,
    kol: 5,
    shipped: 0,
    ready_to_ship_quantity: 3,
    available_ready_to_ship_quantity: 3,
    ban: false,
    bron: false,
    is_custom_product: false,
    description: '',
    buyerId: 1,
    manager_id: 1,
    number_order: 'ЗО-17',
    date_order: new Date('2026-11-01'),
    date_shipments: new Date('2099-01-01'),
    warehouse_readiness_date: null,
    lvl_complectation: 100,
    productionDelay: 0,
    base: '',
    product: { id: 1, name: 'Пресс', articl: 'А-1', quantity: 8 }
  };
  api.fetchShipmentsPagination.mockResolvedValue({
    rows: [order],
    count: 1,
    resultProductionTime: productionTime
  });
  api.fetchAllShipmentsById.mockResolvedValue(order);
  api.fetchReadyToShipQuantityAvailability.mockResolvedValue({
    id: 17,
    kol: 5,
    status: statusShipment.readyToShip,
    ready_to_ship_quantity: 3,
    freeQuantity: 3,
    availableQuantity: 3
  });
  api.fetchCreateShComplit.mockResolvedValue(true);
  api.fetchOneCompany.mockResolvedValue({ id: 1, name: 'Покупатель' });
});

afterEach((): void => {
  wrappers.splice(0).forEach(wrapper => wrapper.unmount());
});

/** Монтирует настоящую цепочку страницы, блока, таблицы и формы отгрузки. */
async function warehousePage(attachTo?: HTMLElement): Promise<VueWrapper> {
  const wrapper = mount(IssueToPull, {
    attachTo,
    props: {
      q: 'Пресс',
      buyerId: '1',
      status: [statusShipment.readyToShip, statusShipment.order],
      rangeStart: '2026-01-01',
      rangeEnd: '2099-12-31'
    },
    global: {
      directives: { 'permission-disabled': {}, 'number-colored': {} },
      stubs: {
        BasePage: { template: '<main><slot /></main>' },
        ModalRight: {
          props: ['open'],
          template: '<div v-if="open"><slot /></div>'
        },
        YTable: {
          template:
            '<div @scroll="$emit(\'unmount-scroll\', $event)"><table><thead><slot name="head" /></thead><tbody><slot name="body" /></tbody></table></div>'
        },
        YTableRow: { template: '<tr><slot /></tr>' },
        YHeadTableRow: { template: '<tr><slot /></tr>' },
        YTableTh: { template: '<th><slot /></th>' },
        YTableTd: { template: '<td><slot /></td>' },
        YTooltip: { template: '<div><slot /></div>' },
        YBaseFilter: true,
        YCalendar: true,
        YTextarea: true,
        YIcon: true,
        YBadges: true,
        YFilterTag: true,
        FilterType: true,
        FilterSelect: true,
        Chip: true,
        TableNameCell: true,
        TableProgressCell: true,
        TableThSort: true,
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
        ModalListUser: true,
        ModalListBuyer: true,
        ModalComplect: true,
        ModalShComplitList: true,
        AttachFileComponent: true,
        HtmlTablePrintControl: true,
        TableExcelExportControl: true
      }
    }
  });
  wrappers.push(wrapper);
  await flushPromises();

  return wrapper;
}

/** Выбирает видимый ЗО и открывает штатную форму отгрузки страницы. */
async function openDispatch(wrapper: VueWrapper): Promise<void> {
  await wrapper.get('[data-testid$="-Tbody-NumberOrder17"]').trigger('click');
  await wrapper.get('[data-testid="IssueToPull-Button-Ship"]').trigger('click');
  await flushPromises();
}

describe('Обновление складской таблицы после отгрузки', () => {
  it('limits visible orders, reloads earlier pages, and prints the full visited range with totals', async () => {
    api.fetchShipmentsPagination.mockImplementation(async ({ offset }) => ({
      rows: Array.from({ length: 25 }, (_, index) => ({
        ...order,
        id: offset * 25 + index + 1
      })),
      count: 125,
      resultProductionTime: { ...productionTime, totalTime: 180 }
    }));
    const wrapper = await warehousePage(document.body);
    const table = wrapper.get('#tableshipments');
    const visibleOrders = (): string[] =>
      table
        .findAll('[data-table-page-row]')
        .map(row => row.attributes('data-table-page-row'));
    Object.defineProperties(table.element, {
      clientHeight: { value: 100 },
      scrollHeight: { value: 1000 }
    });

    for (let page = 1; page <= 4; page++) {
      table.element.scrollTop = 500;
      await table.trigger('scroll');
      table.element.scrollTop = 900;
      await table.trigger('scroll');
      await flushPromises();
    }

    expect(visibleOrders()).toHaveLength(100);
    expect(visibleOrders()[0]).toBe('26');
    expect(visibleOrders().at(-1)).toBe('125');

    table.element.scrollTop = 0;
    await table.trigger('scroll');
    await flushPromises();
    expect(visibleOrders()).toHaveLength(100);
    expect(visibleOrders()[0]).toBe('1');
    expect(api.fetchShipmentsPagination.mock.calls.at(-1)?.[0].offset).toBe(0);

    const printable = await wrapper
      .getComponent(ShipmentsTableBlock)
      .vm.prepareShipmentPrint();
    expect(printable).toBeInstanceOf(HTMLElement);
    if (!(printable instanceof HTMLElement))
      throw new Error('Печать не подготовлена');
    expect(printable.querySelectorAll('[data-table-page-row]')).toHaveLength(
      125
    );
    expect(printable.querySelectorAll('.table-yui-kit__tr_total')).toHaveLength(
      1
    );
    expect(
      printable.querySelector('.table-yui-kit__tr_total')?.textContent?.trim()
    ).toBe(table.get('.table-yui-kit__tr_total').text());
    expect(visibleOrders()).toHaveLength(100);
  });

  it('replaces old quantities after dispatch and preserves the active filters and sort', async (): Promise<void> => {
    const wrapper = await warehousePage();
    expect(wrapper.get('[data-testid$="-Product-Kol17"]').text()).toBe('5');
    expect(
      wrapper.get('[data-testid$="-ReadyToShipQuantity-Edit17"]').text()
    ).toBe('3');
    const initialFilters = api.fetchShipmentsPagination.mock.calls[0][0];
    await openDispatch(wrapper);
    api.fetchShipmentsPagination.mockResolvedValueOnce({
      rows: [
        {
          ...order,
          kol: 2,
          shipped: 3,
          ready_to_ship_quantity: 0,
          status: statusShipment.order
        }
      ],
      count: 1,
      resultProductionTime: productionTime
    });
    await wrapper
      .get('[data-testid="ModalShComlit-Button-Ship"]')
      .trigger('click');
    await flushPromises();

    expect(api.fetchCreateShComplit).toHaveBeenCalledTimes(1);
    expect(api.fetchShipmentsPagination).toHaveBeenCalledTimes(2);
    expect(api.fetchShipmentsPagination.mock.calls[1][0]).toEqual(
      initialFilters
    );
    expect(wrapper.findAll('[data-testid$="-Product-Kol17"]')).toHaveLength(1);
    expect(wrapper.get('[data-testid$="-Product-Kol17"]').text()).toBe('2');
    expect(
      wrapper.get('[data-testid$="-Tbody-ReadyToShipQuantity17"]').text()
    ).toBe('-');
    expect(wrapper.getComponent(ModalShComlit).emitted('close')).toEqual([
      [true]
    ]);
    expect(wrapper.getComponent(ModalShComlit).props('open')).toBe(false);
  });

  it('removes a fully shipped order when it no longer matches the table filters', async (): Promise<void> => {
    api.fetchReadyToShipQuantityAvailability.mockResolvedValueOnce({
      id: 17,
      kol: 5,
      status: statusShipment.readyToShip,
      ready_to_ship_quantity: 3,
      freeQuantity: 5,
      availableQuantity: 5
    });
    const wrapper = await warehousePage();
    await openDispatch(wrapper);
    api.fetchShipmentsPagination.mockResolvedValueOnce({
      rows: [],
      count: 0,
      resultProductionTime: productionTime
    });
    await wrapper
      .get('[data-testid="ModalShComlit-Button-Ship"]')
      .trigger('click');
    await flushPromises();

    expect(api.fetchShipmentsPagination).toHaveBeenCalledTimes(2);
    expect(wrapper.find('[data-testid$="-Product-Kol17"]').exists()).toBe(
      false
    );
  });

  it('keeps the table unchanged when the dispatch is cancelled', async (): Promise<void> => {
    const wrapper = await warehousePage();
    await openDispatch(wrapper);
    await wrapper
      .get('[data-testid="ModalShComlit-Button-Cancel"]')
      .trigger('click');
    await flushPromises();

    expect(api.fetchCreateShComplit).not.toHaveBeenCalled();
    expect(api.fetchShipmentsPagination).toHaveBeenCalledTimes(1);
    expect(wrapper.get('[data-testid$="-Product-Kol17"]').text()).toBe('5');
  });

  it('keeps the table unchanged when the server does not confirm dispatch', async (): Promise<void> => {
    api.fetchCreateShComplit.mockResolvedValueOnce(false);
    const wrapper = await warehousePage();
    await openDispatch(wrapper);
    await wrapper
      .get('[data-testid="ModalShComlit-Button-Ship"]')
      .trigger('click');
    await flushPromises();

    expect(api.fetchShipmentsPagination).toHaveBeenCalledTimes(1);
    expect(wrapper.getComponent(ModalShComlit).emitted('close')).toEqual([
      [false]
    ]);
    expect(wrapper.get('[data-testid$="-Product-Kol17"]').text()).toBe('5');
  });

  it('refreshes the warehouse table after dispatch from an order card', async (): Promise<void> => {
    const wrapper = await warehousePage();
    api.fetchShipmentsPagination.mockResolvedValueOnce({
      rows: [{ ...order, kol: 4, shipped: 1, ready_to_ship_quantity: 2 }],
      count: 1,
      resultProductionTime: productionTime
    });
    wrapper
      .getComponent({ name: 'ModalShipments' })
      .vm.$emit('shipment-dispatched');
    await flushPromises();

    expect(api.fetchShipmentsPagination).toHaveBeenCalledTimes(2);
    expect(wrapper.findAll('[data-testid$="-Product-Kol17"]')).toHaveLength(1);
    expect(wrapper.get('[data-testid$="-Product-Kol17"]').text()).toBe('4');
    expect(
      wrapper.get('[data-testid$="-ReadyToShipQuantity-Edit17"]').text()
    ).toBe('2');
  });
});
