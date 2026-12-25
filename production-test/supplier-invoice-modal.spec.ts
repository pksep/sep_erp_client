import { enableAutoUnmount, flushPromises, mount } from '@vue/test-utils';
import {
  EnumCompanyType,
  GetMaterialsPaginateDtoZod,
  InstansMaterial,
  WaybilTypeComingEnums
} from '@pksep/zod-shared';
import { afterEach, expect, it, vi } from 'vitest';
import ModalAddNewWaybill from '@/components/Sclad/ComingToSclad/ModalAddNewWaybill.vue';
import WaybillTemplateModal from '@/components/Sclad/ComingToSclad/WaybillTemplateModal.vue';
import { modalAddNewWaybillTour } from '@/components/Sclad/ComingToSclad/modal-add-new-waybill.tour';
import { RecourcesEntityEnum } from '@/utils/enums';

const api = vi.hoisted(() => ({
  fetchPositions: vi.fn(),
  fetchMaterials: vi.fn(),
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
vi.mock('@/api/materials', async importOriginal => {
  const { default: useMaterials } =
    await importOriginal<typeof import('@/api/materials')>();
  return {
    default: () => ({
      ...useMaterials(),
      fetchMaterialPagination: api.fetchMaterials
    })
  };
});
vi.mock('@/stores/permissions', () => ({
  usePermissionsStore: () => ({ canRequirement: () => true })
}));

enableAutoUnmount(afterEach);

it('показывает варианты до выбора заказа и переносит в приход только подтверждённые строки', async (): Promise<void> => {
  api.fetchMaterials.mockImplementation(async (input: unknown) => {
    const { instans, searchString } = GetMaterialsPaginateDtoZod.parse(input);
    expect(instans).toBe(InstansMaterial.all);

    return {
      rows: [
        ...(searchString === '009-013-25'
          ? [
              { id: 12, name: 'Кольцо 009-013-25', units_measurement: [] },
              { id: 16, name: 'Кольцо 009-013-25', units_measurement: [] }
            ]
          : []),
        ...(searchString === 'холоднокатаный'
          ? [
              {
                id: 15,
                name: 'пример для проверки',
                units_measurement: [],
                aliases: [
                  { id: 21, alias: 'лист холоднокатаный 1,5х1250х2500' }
                ]
              },
              {
                id: 17,
                name: 'Лист холоднокатаный 2х1250х2500',
                units_measurement: []
              }
            ]
          : []),
        ...(searchString === 'пластиковая'
          ? [
              {
                id: 18,
                name: 'заглушка д. 20мм пластиковая',
                units_measurement: []
              }
            ]
          : [])
      ]
    };
  });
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
        name: 'Заглушка д. 20MM пластиковая',
        quantity: 10,
        unit: 'шт',
        amountWithoutVat: 40.98
      },
      {
        name: 'холоднокатаный 1,5x1250x2500',
        quantity: 0.039,
        unit: 'т',
        amountWithoutVat: 2704.43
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
          props: ['showDetails'],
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
        CreateInvoiceMaterial: {
          props: ['name'],
          emits: ['created'],
          template: `<button data-testid="CreateInvoiceMaterial-Test" @click="$emit('created', {
            id: 42, name, units_measurement: [{ unitTypeId: 1, convertRate: 1, isBase: true }]
          })">{{ name }}</button>`
        },
        ModalEquipment: true,
        ModalInstrumentInformation: true,
        ModalInventaryInformation: true,
        ModalBaseMaterial: {
          props: ['open', 'getOneMaterial'],
          emits: ['respons-material'],
          template: `<button v-if="open" @click="$emit('respons-material', getOneMaterial ? [{ id: 13, name: 'Пробка 20 мм', units_measurement: [] }] : [{ id: 14, name: 'Втулка', measureId: 1, quantity: 3 }])">Выбрать материал</button>`
        },
        ModalMaterialInformation: {
          props: ['open', 'id'],
          template:
            '<div v-if="open" :data-material-id="id">Краткая информация о материале</div>'
        },
        TableImage: true,
        ComingTable: true,
        YSwitch: true,
        YButton: { template: '<button><slot/></button>' }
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
  const createHint = wrapper.get(
    '[data-testid="ModalAddNewWaybill-Buttons-CreateHint"]'
  );
  const template = wrapper.getComponent(WaybillTemplateModal);
  expect(template.props('showDetails')).toBe(false);
  expect(
    wrapper
      .find('[data-testid="ModalAddNewWaybill-Main-ProviderOrders-Table"]')
      .exists()
  ).toBe(true);
  expect(
    wrapper
      .find(
        '[data-testid="ModalAddNewWaybill-Main-TableWrapper-ContrastBlock-Table"]'
      )
      .exists()
  ).toBe(true);
  expect(createHint.attributes('aria-label')).toBe(
    'Выберите заказ поставщика.'
  );
  expect(recognize.element.disabled).toBe(false);
  await recognize.trigger('click');
  expect(openFiles).toHaveBeenCalledOnce();
  expect(api.fetchPositions).not.toHaveBeenCalled();

  const reviewSteps = modalAddNewWaybillTour.filter(
    step =>
      step.attachTo.element.includes('RecognizedPositions') ||
      step.attachTo.element.includes('SupplierInvoiceReview-')
  );
  expect(reviewSteps).toHaveLength(8);
  expect(
    reviewSteps.every(step => !wrapper.find(step.attachTo.element).exists())
  ).toBe(true);

  const file = new File(['invoice'], 'счёт.pdf', { type: 'application/pdf' });
  Object.defineProperty(input.element, 'files', {
    value: [file],
    configurable: true
  });
  await input.trigger('change');
  await flushPromises();
  expect(api.recognize).toHaveBeenCalledWith(file);
  expect(
    reviewSteps.every(step => wrapper.find(step.attachTo.element).exists())
  ).toBe(true);
  expect(
    wrapper
      .find('[data-tour-id="ModalAddNewWaybill-SelectedPositions"]')
      .exists()
  ).toBe(false);
  const review = wrapper.get('[data-testid="SupplierWaybill-ReviewRow-0"]');
  expect(review.text()).toContain('ольцо 009-013- 25');
  expect(review.text()).toContain('100,01');
  const ringOptions = review.get(
    '[data-testid="SupplierWaybill-ReviewSuggestions-0"]'
  );
  expect(
    ringOptions
      .findAll('[data-testid^="SupplierWaybill-ReviewMaterial-"]')
      .map(option => option.text())
  ).toEqual(['Кольцо 009-013-25 (№ 12)', 'Кольцо 009-013-25 (№ 16)']);
  await ringOptions
    .get('[data-testid="SupplierWaybill-ReviewChoice-0-12"]')
    .trigger('click');
  const invoiceDraft = wrapper.get(
    '[data-testid="SupplierWaybill-InvoiceRow-3"]'
  );
  expect(invoiceDraft.text()).toContain('Кольцо 009-013-25');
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
    '[data-testid="SupplierWaybill-InvoiceRow-4"]'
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
  expect(template.props('showDetails')).toBe(true);
  expect(
    wrapper.get('[data-testid="SupplierWaybill-InvoiceRow-4"]').text()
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
  const unmatchedReview = wrapper.get(
    '[data-testid="SupplierWaybill-ReviewRow-1"]'
  );
  expect(unmatchedReview.text()).toContain('Заглушка д. 20MM пластиковая');
  expect(
    unmatchedReview
      .get('[data-testid="SupplierWaybill-ReviewMaterial-1-18"]')
      .text()
  ).toBe('заглушка д. 20мм пластиковая');
  expect(createButton.element.disabled).toBe(true);
  expect(createHint.attributes('aria-label')).toBe(
    'Подтвердите материалы из документа или удалите лишние строки.'
  );
  await unmatchedReview
    .get('[data-testid="SupplierWaybill-ReviewCatalog-1"]')
    .trigger('click');
  await wrapper
    .get('[data-testid="SupplierWaybill-DraftMaterialPicker"]')
    .trigger('click');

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

  const sheetOptions = wrapper.get(
    '[data-testid="SupplierWaybill-ReviewSuggestions-2"]'
  );
  expect(
    sheetOptions.findAll('[data-testid^="SupplierWaybill-ReviewMaterial-"]')
  ).toHaveLength(1);
  expect(sheetOptions.text()).toBe('пример для проверки');
  await sheetOptions
    .get('[data-testid="SupplierWaybill-ReviewChoice-2-15"]')
    .trigger('click');
  const sheet = wrapper.get('[data-testid="SupplierWaybill-InvoiceRow-6"]');
  expect(sheet.text()).toContain('пример для проверки');
  expect(sheet.text()).not.toContain('В выбранном заказе нет этого материала.');
  const reason = sheet.get('[data-testid="SupplierWaybill-DraftReason-6"]');
  const materialLink = reason.get('button');
  expect(materialLink.classes()).toContain('link');
  await materialLink.trigger('focus');
  expect(
    document.body
      .querySelector(
        '.tooltip-yui-kit__hint[data-testid="SupplierWaybill-DraftReason-6"]'
      )
      ?.textContent?.trim()
  ).toBe('В выбранном заказе нет этого материала.');
  await materialLink.trigger('blur');

  const note = sheet.get('[aria-label="Примечание"]');
  expect(note.element.closest('td')?.querySelector('button')).toBeNull();

  const draftDelete = sheet.get('[aria-label="Удалить строку из черновика"]');
  const orderDelete = recognizedRow.get('[data-testid$="-TdDelete"]');
  expect(draftDelete.classes()).toContain(
    'coming-provider-selected-table__action'
  );
  expect(orderDelete.classes()).toContain(
    'coming-provider-selected-table__action'
  );
  expect(draftDelete.element.parentElement?.className).toBe(
    orderDelete.element.parentElement?.className
  );
  expect(sheet.findAll<HTMLInputElement>('input')[0].element.value).toBe(
    '0.039'
  );
  expect(sheet.findAll<HTMLInputElement>('input')[1].element.value).toMatch(
    /^2704[.,]43$/
  );
  expect(createButton.element.disabled).toBe(true);
  expect(createHint.attributes('tabindex')).toBe('0');
  await createHint.trigger('focus');
  expect(
    document.body
      .querySelector(
        '.tooltip-yui-kit__hint.modal-add-new-waybill__create-hint'
      )
      ?.textContent?.trim()
  ).toBe('Удалите из прихода позиции, которых нет в выбранном заказе.');
  await createHint.trigger('blur');
  await sheet
    .get('[aria-label="Удалить строку из черновика"]')
    .trigger('click');
  expect(
    wrapper.find('[data-testid^="SupplierWaybill-InvoiceRow-"]').exists()
  ).toBe(false);
  expect(createButton.element.disabled).toBe(false);
  expect(createHint.attributes('tabindex')).toBeUndefined();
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

  api.recognize.mockResolvedValueOnce({
    positions: [
      {
        name: 'ольцо 009-013- 25',
        quantity: 1,
        unit: 'шт',
        amountWithoutVat: 50
      }
    ],
    skippedRows: 0
  });
  await input.trigger('change');
  await flushPromises();
  const newReview = wrapper.get('[data-testid="SupplierWaybill-ReviewRow-7"]');
  const orderChoice = newReview.get(
    '[data-testid="SupplierWaybill-ReviewMaterial-7-12"]'
  );
  expect(orderChoice.text()).toContain('в заказе');
  expect(createButton.element.disabled).toBe(true);
  await newReview.get('[aria-label^="Удалить строку"]').trigger('click');
  expect(createButton.element.disabled).toBe(false);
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

  api.recognize.mockResolvedValueOnce({
    positions: [
      {
        name: 'Втулка из документа',
        quantity: 7,
        unit: 'шт',
        amountWithoutVat: 54.45
      },
      {
        name: 'Уплотнитель А12',
        quantity: 1,
        unit: 'шт',
        amountWithoutVat: 10
      },
      {
        name: 'Уплотнитель Б23',
        quantity: 1,
        unit: 'шт',
        amountWithoutVat: 10
      }
    ],
    skippedRows: 0
  });
  const secondFile = new File(['invoice'], 'счёт 2.pdf', {
    type: 'application/pdf'
  });
  Object.defineProperty(input.element, 'files', {
    value: [secondFile],
    configurable: true
  });
  await input.trigger('change');
  await flushPromises();
  const sharedSearchCalls = api.fetchMaterials.mock.calls.filter(
    ([call]) => call.searchString === 'уплотнитель'
  );
  expect(sharedSearchCalls).toHaveLength(1);
  await wrapper
    .get('[data-testid^="SupplierWaybill-ReviewCreate-"]')
    .trigger('click');
  await flushPromises();
  const materialCreator = wrapper.get(
    '[data-testid="CreateInvoiceMaterial-Test"]'
  );
  expect(materialCreator.text()).toBe('Втулка из документа');
  await materialCreator.trigger('click');
  const createdMaterial = wrapper
    .findAll('[data-testid^="SupplierWaybill-InvoiceRow-"]')
    .find(row => row.text().includes('Втулка из документа'));
  expect(
    createdMaterial
      ?.findAll<HTMLInputElement>('input')
      .map(field => field.element.value)
  ).toEqual(['7', '54.45', '']);
  await wrapper
    .get('[aria-label="Удалить документ «счёт 2.pdf»"]')
    .trigger('click');
  expect(wrapper.text()).not.toContain('счёт 2.pdf');
  expect(createdMaterial?.exists()).toBe(true);

  await wrapper.setProps({ open: false });
  await wrapper.setProps({ open: true });
  expect(
    wrapper.find('[data-testid^="SupplierWaybill-InvoiceRow-"]').exists()
  ).toBe(false);
  expect(api.createWaybill).not.toHaveBeenCalled();
});
