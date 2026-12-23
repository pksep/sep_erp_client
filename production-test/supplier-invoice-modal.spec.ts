import { enableAutoUnmount, flushPromises, mount } from '@vue/test-utils';
import { EnumCompanyType, WaybilTypeComingEnums } from '@pksep/zod-shared';
import { afterEach, expect, it, vi } from 'vitest';
import ModalAddNewWaybill from '@/components/Sclad/ComingToSclad/ModalAddNewWaybill.vue';
import { RecourcesEntityEnum } from '@/utils/enums';

const api = vi.hoisted(() => ({
  fetchPositions: vi.fn(),
  recognize: vi.fn(),
  createWaybill: vi.fn()
}));

vi.mock('@/api/delivery', () => ({
  default: () => ({
    fetchDeliveryOrdersByCompany: async () => [{ id: 8 }],
    fetchDeliveryPositionsById: api.fetchPositions
  })
}));
vi.mock('@/api/waybill', () => ({
  default: () => ({
    createWaybill: api.createWaybill,
    recognizeSupplierInvoice: api.recognize
  })
}));
vi.mock('@/stores/permissions', () => ({
  usePermissionsStore: () => ({ canRequirement: () => true })
}));

enableAutoUnmount(afterEach);

it('показывает в таблице позиции, добавленные вручную и из счёта', async (): Promise<void> => {
  api.fetchPositions.mockResolvedValue({
    id: 8,
    delivery_positions: [
      {
        deliveryId: 8,
        deliveryPositionId: 20,
        entityId: 12,
        name: 'Кольцо 009-013-25'
      },
      {
        deliveryId: 8,
        deliveryPositionId: 21,
        entityId: 13,
        name: 'Пробка 20 мм'
      }
    ].map(line => ({
      ...line,
      type: RecourcesEntityEnum.material,
      unit: 'шт',
      quantity: 20,
      availableQuantity: 20,
      aliases: []
    }))
  });
  api.recognize.mockResolvedValue({
    positions: [
      {
        name: 'ольцо 009-013- 25',
        quantity: 2,
        unit: 'шт',
        amountWithoutVat: 100.01
      },
      {
        name: 'Заглушка д. 20мм пластиковая',
        quantity: 10,
        unit: 'шт',
        amountWithoutVat: 40.98
      }
    ],
    skippedRows: 0
  });

  const wrapper = mount(ModalAddNewWaybill, {
    props: { open: true, type: WaybilTypeComingEnums.provider },
    global: {
      directives: { 'permission-disabled': {} },
      mocks: { $t: (key: string): string => key },
      stubs: {
        WaybillTemplateModal: {
          template: '<section><slot/><slot name="bottom"/></section>'
        },
        ContrastBlock: { template: '<div><slot/></div>' },
        FilterSelect: { template: '<button>Поставщик</button>' },
        DeliveriesByCompanyTable: {
          emits: ['unmount-select'],
          template: `<button @click="$emit('unmount-select', { id: 8 })"/>`
        },
        ModalListWayBillProviders: {
          emits: ['change', 'unmount'],
          setup: () => ({
            provider: {
              id: 1,
              name: 'Поставщик',
              type: [EnumCompanyType.provider]
            }
          }),
          template: `<button @click="$emit('change', provider); $emit('unmount')"/>`
        },
        ModalKitsList: true,
        ModalEquipment: true,
        ModalInstrumentInformation: true,
        ModalInventaryInformation: true,
        ModalMaterialInformation: true,
        TableImage: true,
        ComingTable: true,
        YSwitch: true,
        YButton: { template: '<button><slot/></button>' },
        YBaseFilter: {
          props: ['options'],
          emits: ['change'],
          template: `<select @change="$emit('change', $event.target.value)"><option value="">Выбрать</option><option v-for="item in options" :key="item.key" :value="item.key">{{ item.value }}</option></select>`
        }
      }
    }
  });

  await flushPromises();
  const recognize = wrapper.get<HTMLButtonElement>(
    '[data-testid="SupplierWaybill-Recognize"]'
  );
  const orders = wrapper.get(
    '[data-testid="ModalAddNewWaybill-Main-ProviderOrders-Table"]'
  );
  const input = wrapper.get('input[type="file"]');
  const openFiles = vi.spyOn(input.element as HTMLInputElement, 'click');

  expect(recognize.element.disabled).toBe(true);
  await recognize.trigger('click');
  expect(openFiles).not.toHaveBeenCalled();
  expect(wrapper.text()).not.toContain(
    'Выберите заказ поставщика с материалами.'
  );

  await wrapper
    .get('[data-testid="ModalAddNewWaybill-Main-ProviderFilter"]')
    .trigger('click');
  await wrapper
    .get('[data-testid="ModalAddNewWaybill-ModalListBuyer"]')
    .trigger('click');
  await flushPromises();

  api.fetchPositions.mockResolvedValueOnce({
    id: 8,
    delivery_positions: [
      {
        deliveryId: 8,
        deliveryPositionId: 20,
        entityId: 12,
        name: 'Кольцо 009-013-25',
        type: RecourcesEntityEnum.material,
        unit: 'шт',
        quantity: 0,
        availableQuantity: 0,
        aliases: []
      }
    ]
  });
  await orders.trigger('click');
  await flushPromises();
  expect(recognize.element.disabled).toBe(true);

  await orders.trigger('click');
  await flushPromises();
  expect(recognize.element.disabled).toBe(false);

  const selectedTableId =
    'ModalAddNewWaybill-Main-TableWrapper-Block-SelectedTable';
  const addButton = wrapper.get<HTMLButtonElement>(
    '[data-testid="ModalAddNewWaybill-Main-TableWrapper-ContrastBlock-Button-Add"]'
  );
  const createButton = wrapper.get<HTMLButtonElement>(
    '[data-testid="ModalAddNewWaybill-Buttons-Create"]'
  );
  expect(createButton.element.disabled).toBe(true);

  await wrapper
    .get(
      '[data-testid="ModalAddNewWaybill-Main-TableWrapper-ContrastBlock-Table-Row20"]'
    )
    .trigger('click');
  expect(addButton.element.disabled).toBe(false);
  await addButton.trigger('click');

  expect(createButton.element.disabled).toBe(false);
  expect(
    wrapper.get('[data-tour-id="ModalAddNewWaybill-SelectedPositions"]').text()
  ).toContain('Выбранные позиции');
  const manualRow = wrapper.get(`[data-testid="${selectedTableId}-Row20"]`);
  expect(manualRow.text()).toContain('Кольцо 009-013-25');
  expect(
    manualRow.get<HTMLInputElement>('[data-testid$="-TdCount"] input').element
      .value
  ).toBe('20');
  await manualRow.get('[data-testid$="-TdDelete"]').trigger('click');
  expect(
    wrapper.find(`[data-testid="${selectedTableId}-Row20"]`).exists()
  ).toBe(false);
  expect(createButton.element.disabled).toBe(true);

  await recognize.trigger('click');
  expect(openFiles).toHaveBeenCalledOnce();

  const file = new File(['invoice'], 'счёт.pdf', { type: 'application/pdf' });
  Object.defineProperty(input.element, 'files', {
    value: [file],
    configurable: true
  });
  await input.trigger('change');
  await flushPromises();

  expect(api.recognize).toHaveBeenCalledWith(file);
  const recognizedRow = wrapper.get(`[data-testid="${selectedTableId}-Row20"]`);
  expect(recognizedRow.text()).toContain('Кольцо 009-013-25');
  expect(
    recognizedRow.get<HTMLInputElement>('[data-testid$="-TdCount"] input')
      .element.value
  ).toBe('2');
  expect(
    recognizedRow.get<HTMLInputElement>('[data-testid$="-TdSum"] input').element
      .value
  ).toMatch(/^100[.,]01$/);
  expect(
    wrapper.get('[data-testid="SupplierWaybill-PendingPositions"]').text()
  ).toContain('Заглушка д. 20мм пластиковая');
  await wrapper.get('[data-testid="SupplierWaybill-Assign-0"]').setValue('13');

  const assignedRow = wrapper.get(`[data-testid="${selectedTableId}-Row21"]`);
  expect(assignedRow.text()).toContain('Пробка 20 мм');
  expect(
    assignedRow.get<HTMLInputElement>('[data-testid$="-TdCount"] input').element
      .value
  ).toBe('10');
  expect(
    assignedRow.get<HTMLInputElement>('[data-testid$="-TdSum"] input').element
      .value
  ).toMatch(/^40[.,]98$/);
  expect(
    wrapper.find('[data-testid="SupplierWaybill-PendingPositions"]').exists()
  ).toBe(false);
  expect(api.createWaybill).not.toHaveBeenCalled();
});
