import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { flushPromises, mount, type VueWrapper } from '@vue/test-utils';
import ModalShComlit from '@/components/Sclad/IssueToPull/ModalShComlit.vue';
import type { IReadyToShipQuantityAvailability } from '@/api/interface/ready-to-ship-quantity';
import type { IModalShComlitProps } from '@/components/Sclad/IssueToPull/interfaces/interfaces';
import { showMessage } from '@/utils';

const api = vi.hoisted(() => ({
  fetchReadyToShipQuantityAvailability: vi.fn(),
  fetchAllShipmentsById: vi.fn(),
  fetchCreateShComplit: vi.fn()
}));

vi.mock('@/api/shipments', () => ({ default: () => api }));
vi.mock('@/stores/shipments', () => ({ useShipmentStore: () => api }));
vi.mock('@/stores/users', () => ({
  useUsersStore: () => ({
    getUsers: [],
    getAllUsers: vi.fn().mockResolvedValue([])
  })
}));
vi.mock('@/stores/permissions', () => ({
  usePermissionsStore: () => ({ can: () => true, canRequirement: () => true })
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
vi.mock('@/components/FileBase/AttachFileComponent.vue', () => ({
  default: {}
}));
vi.mock('@/components/ExcelExport/HtmlTablePrintControl.vue', () => ({
  default: {}
}));
vi.mock('@/components/ExcelExport/TableExcelExportControl.vue', () => ({
  default: {}
}));

const wrappers: VueWrapper[] = [];

/** Монтирует форму с настоящим числовым полем и серверным расчётом вне таблицы. */
async function modal(
  props: Partial<IModalShComlitProps> = {}
): Promise<VueWrapper> {
  const wrapper = mount(ModalShComlit, {
    props: { open: true, shipmentsId: 17, ...props },
    global: {
      directives: { 'permission-disabled': {} },
      stubs: {
        ModalRight: { name: 'ModalRight', template: '<div><slot /></div>' },
        YTable: {
          template:
            '<table><thead><slot name="head" /></thead><tbody><slot name="body" /></tbody></table>'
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
        TableNameCell: true,
        TableProgressCell: true,
        ModalListUser: true,
        ModalListBuyer: true,
        ModalCompany: true,
        ModalProduct: true,
        ModalOpenFile: true,
        ModalComplect: true,
        AttachFileComponent: true,
        HtmlTablePrintControl: true,
        TableExcelExportControl: true,
        YInputNumber: false,
        YButton: false
      }
    }
  });
  wrappers.push(wrapper);
  await flushPromises();

  return wrapper;
}

beforeEach((): void => {
  vi.resetAllMocks();
  api.fetchAllShipmentsById.mockResolvedValue({
    id: 17,
    productId: 1,
    kol: 5,
    shipped: 0,
    number_order: 'ЗО-17',
    date_order: new Date('2026-11-01'),
    date_shipments: new Date('2026-12-01'),
    product: { id: 1, name: 'Пресс', quantity: 8, in_kit: 2 }
  });
  api.fetchReadyToShipQuantityAvailability.mockResolvedValue({
    id: 17,
    kol: 5,
    status: 'Готово к отгрузке',
    ready_to_ship_quantity: 1,
    freeQuantity: 3,
    availableQuantity: 3
  });
});

afterEach((): void => {
  wrappers.splice(0).forEach(wrapper => wrapper.unmount());
});

describe('Свободное количество в форме отгрузки', () => {
  it('uses stock minus other orders from the server for the column, initial quantity and input limit', async (): Promise<void> => {
    const wrapper = await modal();
    expect(api.fetchReadyToShipQuantityAvailability).toHaveBeenCalledWith(17);
    expect(
      wrapper
        .get('[data-testid="ModalShComlit-TableBodyChild-FreeQuantity"]')
        .text()
    ).toBe('3');
    const input = wrapper.getComponent(
      '[data-testid="ModalShComlit-TableBody-NeedByShipmentInput"]'
    );
    expect(input.props('max')).toBe(3);
    expect(input.props('modelValue')).toBe(3);
    expect(input.attributes('disabled')).toBeUndefined();
  });

  it('shows free stock above demand but limits the shipment to demand', async (): Promise<void> => {
    api.fetchReadyToShipQuantityAvailability.mockResolvedValue({
      id: 17,
      kol: 2,
      status: 'Готово к отгрузке',
      ready_to_ship_quantity: 1,
      freeQuantity: 7,
      availableQuantity: 2
    });
    const wrapper = await modal();
    expect(
      wrapper
        .get('[data-testid="ModalShComlit-TableBodyChild-FreeQuantity"]')
        .text()
    ).toBe('7');
    const input = wrapper.getComponent(
      '[data-testid="ModalShComlit-TableBody-NeedByShipmentInput"]'
    );
    expect(input.props('max')).toBe(2);
    expect(input.props('modelValue')).toBe(2);
  });

  it('disables shipping when all stock is assigned to other orders', async (): Promise<void> => {
    api.fetchReadyToShipQuantityAvailability.mockResolvedValue({
      id: 17,
      kol: 5,
      status: 'Заказано',
      ready_to_ship_quantity: null,
      freeQuantity: 0,
      availableQuantity: 0
    });
    const wrapper = await modal();
    expect(
      wrapper
        .get('[data-testid="ModalShComlit-TableBodyChild-FreeQuantity"]')
        .text()
    ).toBe('0');
    expect(
      wrapper
        .getComponent(
          '[data-testid="ModalShComlit-TableBody-NeedByShipmentInput"]'
        )
        .attributes('disabled')
    ).toBeDefined();
    expect(
      wrapper
        .get('[data-testid="ModalShComlit-Button-Ship"]')
        .attributes('disabled')
    ).toBeDefined();
  });

  it('does not fall back to full stock on availability failure and allows a refresh', async (): Promise<void> => {
    api.fetchReadyToShipQuantityAvailability.mockRejectedValueOnce(
      new Error('Offline')
    );
    const wrapper = await modal();
    expect(
      wrapper
        .find('[data-testid="ModalShComlit-TableBodyChild-FreeQuantity"]')
        .exists()
    ).toBe(false);
    expect(
      wrapper
        .get('[data-testid="ModalShComlit-Button-Ship"]')
        .attributes('disabled')
    ).toBeDefined();
    expect(showMessage).toHaveBeenCalledWith(
      '',
      'Не удалось загрузить свободное количество',
      'e'
    );
    wrapper.getComponent({ name: 'ModalRight' }).vm.$emit('unmount-refresh');
    await flushPromises();
    expect(
      wrapper
        .get('[data-testid="ModalShComlit-TableBodyChild-FreeQuantity"]')
        .text()
    ).toBe('3');
  });

  it('ignores availability returned after the modal closes', async (): Promise<void> => {
    let finish!: (value: IReadyToShipQuantityAvailability) => void;
    api.fetchReadyToShipQuantityAvailability.mockImplementationOnce(
      () =>
        new Promise<IReadyToShipQuantityAvailability>(resolve => {
          finish = resolve;
        })
    );
    const wrapper = await modal();
    await wrapper.setProps({ open: false });
    finish({
      id: 17,
      kol: 5,
      status: 'Готово к отгрузке',
      ready_to_ship_quantity: 1,
      freeQuantity: 3,
      availableQuantity: 3
    });
    await flushPromises();
    expect(
      wrapper
        .find('[data-testid="ModalShComlit-TableBodyChild-FreeQuantity"]')
        .exists()
    ).toBe(false);
  });

  it('refreshes availability even for positions passed into the modal', async (): Promise<void> => {
    const wrapper = await modal({
      selectedShipments: [
        {
          id: 17,
          kol: 5,
          shipped: 0,
          product: { id: 1, quantity: 8 }
        }
      ]
    });
    expect(api.fetchAllShipmentsById).not.toHaveBeenCalled();
    expect(api.fetchReadyToShipQuantityAvailability).toHaveBeenCalledWith(17);
    expect(
      wrapper
        .get('[data-testid="ModalShComlit-TableBodyChild-FreeQuantity"]')
        .text()
    ).toBe('3');
  });
});
