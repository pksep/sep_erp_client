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

it('добавляет материалы и строки счёта до выбора поставщика и переносит их в заказ', async (): Promise<void> => {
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
      },
      {
        deliveryId: 8,
        deliveryPositionId: 22,
        entityId: 14,
        name: 'Втулка'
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
        FilterSelect: {
          emits: ['clear'],
          template: `<button @keydown.delete="$emit('clear')">Поставщик</button>`
        },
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
        ModalBaseMaterial: {
          props: ['open'],
          emits: ['respons-material'],
          template: `<button v-if="open" @click="$emit('respons-material', [{ id: 14, name: 'Втулка', measureId: 1, quantity: 3 }])">Выбрать втулку</button>`
        },
        ModalMaterialInformation: {
          props: ['open', 'id'],
          template:
            '<div v-if="open" :data-material-id="id">Краткая информация о материале</div>'
        },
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
  const input = wrapper.get('input[type="file"]');
  const openFiles = vi.spyOn(input.element as HTMLInputElement, 'click');
  const createButton = wrapper.get<HTMLButtonElement>(
    '[data-testid="ModalAddNewWaybill-Buttons-Create"]'
  );
  expect(recognize.element.disabled).toBe(false);
  await recognize.trigger('click');
  expect(openFiles).toHaveBeenCalledOnce();
  expect(api.fetchPositions).not.toHaveBeenCalled();

  const file = new File(['invoice'], 'счёт.pdf', { type: 'application/pdf' });
  Object.defineProperty(input.element, 'files', {
    value: [file],
    configurable: true
  });
  await input.trigger('change');
  await flushPromises();
  expect(api.recognize).toHaveBeenCalledWith(file);
  expect(
    wrapper.get('[data-tour-id="ModalAddNewWaybill-SelectedPositions"]').text()
  ).toContain('Выбранные позиции');
  const invoiceDraft = wrapper.get(
    '[data-testid="SupplierWaybill-InvoiceRow-0"]'
  );
  expect(invoiceDraft.text()).toContain('ольцо 009-013- 25');
  const invoiceFields = invoiceDraft.findAll<HTMLInputElement>('input');
  expect(invoiceFields[0].element.value).toBe('2');
  expect(invoiceFields[1].element.value).toMatch(/^100[.,]01$/);
  expect(createButton.element.disabled).toBe(true);

  await wrapper
    .get('[data-testid="SupplierWaybill-AddDraftMaterial"]')
    .trigger('click');
  await wrapper
    .get('[data-testid="SupplierWaybill-DraftMaterialPicker"]')
    .trigger('click');
  const catalogDraft = wrapper.get(
    '[data-testid="SupplierWaybill-InvoiceRow-2"]'
  );
  expect(catalogDraft.text()).toContain('Втулка');
  expect(catalogDraft.get<HTMLInputElement>('input').element.value).toBe('3');
  expect(createButton.element.disabled).toBe(true);

  const providerFilter = wrapper.get(
    '[data-testid="ModalAddNewWaybill-Main-ProviderFilter"]'
  );
  await providerFilter.trigger('click');
  await wrapper
    .get('[data-testid="ModalAddNewWaybill-ModalListBuyer"]')
    .trigger('click');
  await flushPromises();
  expect(
    wrapper.get('[data-testid="SupplierWaybill-InvoiceRow-2"]').text()
  ).toContain('Втулка');
  expect(createButton.element.disabled).toBe(true);
  const orders = wrapper.get(
    '[data-testid="ModalAddNewWaybill-Main-ProviderOrders-Table"]'
  );
  await orders.trigger('click');
  await flushPromises();
  expect(recognize.element.disabled).toBe(false);

  const selectedTableId =
    'ModalAddNewWaybill-Main-TableWrapper-Block-SelectedTable';
  const catalogRow = wrapper.get(`[data-testid="${selectedTableId}-Row22"]`);
  expect(catalogRow.text()).toContain('Втулка');
  expect(
    catalogRow.get<HTMLInputElement>('[data-testid$="-TdCount"] input').element
      .value
  ).toBe('3');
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
  const unmatchedRow = wrapper.get(
    '[data-testid^="SupplierWaybill-InvoiceRow-"]'
  );
  expect(unmatchedRow.text()).toContain('Заглушка д. 20мм пластиковая');
  const recognizedFields = unmatchedRow.findAll<HTMLInputElement>('input');
  expect(recognizedFields[0].element.value).toBe('10');
  expect(recognizedFields[1].element.value).toMatch(/^40[.,]98$/);
  expect(createButton.element.disabled).toBe(true);
  await unmatchedRow
    .get('[data-testid^="SupplierWaybill-Assign-"]')
    .setValue('13');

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
    wrapper.find('[data-testid^="SupplierWaybill-InvoiceRow-"]').exists()
  ).toBe(false);
  expect(createButton.element.disabled).toBe(false);
  await wrapper
    .get(`[data-testid="${selectedTableId}-Row21-Material"]`)
    .trigger('click');
  expect(
    document.body
      .querySelector(`[data-testid="${selectedTableId}-MaterialInfo"]`)
      ?.getAttribute('data-material-id')
  ).toBe('13');

  await recognizedRow.get('[data-testid$="-TdDelete"]').trigger('click');
  expect(
    wrapper.find(`[data-testid="${selectedTableId}-Row20"]`).exists()
  ).toBe(false);
  await wrapper
    .get(
      '[data-testid="ModalAddNewWaybill-Main-TableWrapper-ContrastBlock-Table-Row20"]'
    )
    .trigger('click');
  const addButton = wrapper.get<HTMLButtonElement>(
    '[data-testid="ModalAddNewWaybill-Main-TableWrapper-ContrastBlock-Button-Add"]'
  );
  expect(addButton.element.disabled).toBe(false);
  await addButton.trigger('click');
  expect(
    wrapper
      .get(`[data-testid="${selectedTableId}-Row20"]`)
      .get<HTMLInputElement>('[data-testid$="-TdCount"] input').element.value
  ).toBe('20');

  await providerFilter.trigger('keydown.delete');
  expect(createButton.element.disabled).toBe(true);
  const draftRows = wrapper.findAll(
    '[data-testid^="SupplierWaybill-InvoiceRow-"]'
  );
  const transferredRow = draftRows.find(row =>
    row.text().includes('Пробка 20 мм')
  );
  const transferredFields = transferredRow?.findAll<HTMLInputElement>('input');
  expect(transferredFields?.[0].element.value).toBe('10');
  expect(transferredFields?.[1].element.value).toMatch(/^40[.,]98$/);

  await wrapper.setProps({ open: false });
  await wrapper.setProps({ open: true });
  expect(
    wrapper.find('[data-testid^="SupplierWaybill-InvoiceRow-"]').exists()
  ).toBe(false);
  expect(api.createWaybill).not.toHaveBeenCalled();
});
