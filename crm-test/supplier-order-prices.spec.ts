import { enableAutoUnmount, flushPromises, mount } from '@vue/test-utils';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { defineComponent, h } from 'vue';
import { EnumEntityDeliveryItem, type ModelMaterial } from '@pksep/zod-shared';
import type { IDeliveryItem } from '@/components/Delivery/interface';
import DeliveryChoosedTable from '@/components/Delivery/DeliveryChoosedTable.vue';
import ModalAddProviderOrderSupply from '@/components/Sclad/OrderSuppliers/ModalAddProviderOrderSupply.vue';
import useDeliverySupplyForm from '@/components/Sclad/OrderSuppliers/extensions/use-delivery-supply-form';
import {
  compareMaterialPurchaseSuppliers,
  getMaterialPurchaseAttachment
} from '@/api/material-purchase-requests';
import { ClientError } from '@pksep/reqi';
import { useNotificationsStore } from '@/stores/notifications';

const requests = vi.hoisted(() => ({
  fetchNewDeliveries: vi.fn().mockResolvedValue({ id: 33 }),
  fetchDeliveryMaterialPrices: vi.fn().mockImplementation((companyId = 0) => {
    const pricesByCompany: Record<number, number> = { 7: 12.35, 8: 10 };

    return [
      { materialId: 21, unitPrice: pricesByCompany[companyId] ?? 9 },
      { materialId: 22, unitPrice: 1 }
    ];
  })
}));

vi.mock('@/api/delivery', () => ({ default: () => requests }));
vi.mock('@/api/material-purchase-requests', () => ({
  getMaterialPurchaseAttachment: vi.fn(),
  listMaterialPurchaseRequests: vi.fn(),
  compareMaterialPurchaseSuppliers: vi.fn().mockResolvedValue({
    materials: [],
    suppliers: []
  })
}));
vi.mock('@/stores/permissions', () => ({
  usePermissionsStore: () => ({ canRequirement: () => true })
}));

vi.mock('@/stores/edizm', async () => {
  const { ref } = await import('vue');

  return {
    useEdizmStore: () => ({
      allTypeEdizm: ref([
        {
          name: 'Quantitative units',
          edizm: [{ id: 1, short_name: 'pcs' }]
        }
      ]),
      getAllTypeEdizm: vi.fn()
    })
  };
});

enableAutoUnmount(afterEach);
beforeEach(() => vi.clearAllMocks());

const supplierModalMountOptions = {
  global: {
    directives: { 'permission-disabled': () => {} },
    stubs: {
      TemplateItemModal: {
        name: 'TemplateItemModal',
        props: ['loader', 'isActionDisabled'],
        template: '<main><slot name="title"/><slot/></main>'
      },
      BaseModal: {
        props: ['open'],
        template: '<section v-if="open"><slot/></section>'
      },
      FilterSelect: true,
      RecourcesRepresintation: true,
      DeliveryChoosedTable: true,
      MaterialPurchaseRequestPicker: true,
      ModalMaterialPurchaseRequest: true,
      ModalMaterialInformation: true,
      YCalendar: true,
      YInput: true,
      YInputNumber: true,
      YButton: { template: '<button><slot/></button>' }
    }
  }
};

const OrderForm = defineComponent({
  setup: useDeliverySupplyForm,
  render() {
    return h(DeliveryChoosedTable, {
      items: this.stateDilveryTable.items,
      getItemSum: this.getItemSum,
      onUnmountChangeItem: this.replacementDeliveryItem
    });
  }
});

const mountOptions = {
  global: {
    mocks: { $t: (key: string) => key },
    stubs: {
      Teleport: true,
      ModalInstrumentInformation: true,
      ModalEquipment: true,
      ModalMaterialInformation: true,
      ModalInventaryInformation: true,
      PlannedDateLink: true
    },
    directives: { 'permission-disabled': () => {} }
  }
};

it('прикрепляет заявки при открытии и из формы заказа, добавляя их количества', async (): Promise<void> => {
  const material = {
    id: 21,
    name: 'Монитор',
    ban: false,
    units_measurement: [{ unitTypeId: 1, convertRate: 1, isBase: true }]
  };
  const summary = (id: number) => ({
    id,
    name: `Заявка №${id}`,
    createdAt: '2026-12-22T09:00:00Z',
    updatedAt: '2026-12-22T09:00:00Z',
    materialIds: [21]
  });
  const firstAttachment = {
    requests: [summary(1)],
    materials: [{ ...material, quantity: 3 }]
  };
  let releaseAttachment: (() => void) | undefined;
  vi.mocked(getMaterialPurchaseAttachment)
    .mockImplementationOnce(() =>
      new Promise<void>(resolve => {
        releaseAttachment = resolve;
      }).then(() => firstAttachment)
    )
    .mockRejectedValueOnce(new Error('Не удалось загрузить заявку'))
    .mockResolvedValueOnce({
      requests: [summary(2)],
      materials: [{ ...material, quantity: 4 }]
    })
    .mockResolvedValueOnce(firstAttachment);

  const wrapper = mount(ModalAddProviderOrderSupply, {
    props: { open: true },
    ...supplierModalMountOptions
  });

  const catalog = wrapper.getComponent({ name: 'RecourcesRepresintation' }).vm.$
    .uid;
  const attach = wrapper
    .findAll('button')
    .find(button => button.text() === 'Прикрепить заявку');
  await attach?.trigger('click');
  const picker = wrapper.getComponent({
    name: 'MaterialPurchaseRequestPicker'
  });
  picker.vm.$emit('attach', [1]);
  await wrapper.vm.$nextTick();
  expect(picker.props('busy')).toBe(true);
  expect(
    wrapper.getComponent({ name: 'TemplateItemModal' }).props('loader')
  ).toBe(false);
  releaseAttachment?.();
  await flushPromises();

  expect(
    wrapper.getComponent({ name: 'RecourcesRepresintation' }).vm.$.uid
  ).toBe(catalog);
  expect(
    wrapper
      .getComponent({ name: 'MaterialPurchaseRequestPicker' })
      .props('open')
  ).toBe(false);
  const table = wrapper.getComponent({ name: 'SupplierOrderDistribution' });
  expect(table.props('items')).toMatchObject([{ entityId: 21, quantity: 3 }]);
  expect(
    wrapper.get('[data-testid="SupplierOrder-AttachedRequests"]').text()
  ).toContain('Заявка №1');
  await attach?.trigger('click');
  wrapper
    .getComponent({ name: 'MaterialPurchaseRequestPicker' })
    .vm.$emit('attach', [1, 2]);
  await flushPromises();
  const retryPicker = wrapper.getComponent({
    name: 'MaterialPurchaseRequestPicker'
  });
  expect(retryPicker.props('attachmentError')).toBe(
    'Не удалось загрузить заявку'
  );
  expect(table.props('items')).toMatchObject([{ entityId: 21, quantity: 3 }]);
  retryPicker.vm.$emit('attach', [1, 2]);
  await flushPromises();

  expect(getMaterialPurchaseAttachment).toHaveBeenNthCalledWith(3, [2]);
  expect(table.props('items')).toMatchObject([{ entityId: 21, quantity: 7 }]);
  expect(
    wrapper
      .findAll('[data-testid="SupplierOrder-AttachedRequests"] button.link')
      .map(item => item.text())
  ).toEqual(['Заявка №1', 'Заявка №2']);

  await wrapper.setProps({ open: false, purchaseRequestIds: [1] });
  await wrapper.setProps({ open: true });
  await flushPromises();
  expect(getMaterialPurchaseAttachment).toHaveBeenNthCalledWith(4, [1]);
  expect(
    wrapper.getComponent({ name: 'SupplierOrderDistribution' }).props('items')
  ).toMatchObject([{ entityId: 21, quantity: 3 }]);
});

it('показывает действия с заявками только на вкладке материалов и без позиций других типов', async (): Promise<void> => {
  const wrapper = mount(ModalAddProviderOrderSupply, {
    props: { open: true },
    ...supplierModalMountOptions
  });
  const catalog = wrapper.getComponent({ name: 'RecourcesRepresintation' });
  const attached = (): boolean =>
    wrapper.findComponent({ name: 'SupplierOrderAttachedRequests' }).exists();

  expect(attached()).toBe(true);
  expect(
    wrapper.findComponent({ name: 'SupplierOrderDistribution' }).exists()
  ).toBe(true);
  catalog.vm.$emit(
    'unmount-change-entity-type',
    EnumEntityDeliveryItem.instrument
  );
  await wrapper.vm.$nextTick();
  expect(attached()).toBe(false);
  expect(
    wrapper.findComponent({ name: 'SupplierOrderDistribution' }).exists()
  ).toBe(false);

  catalog.vm.$emit('unmount-select', {
    id: 45,
    name: 'Инструмент',
    pInstrumentId: 1
  });
  await wrapper.vm.$nextTick();
  await wrapper.get('button[data-testid$="-ButtonChoose"]').trigger('click');
  await flushPromises();
  expect(
    wrapper.getComponent(DeliveryChoosedTable).props('items')
  ).toMatchObject([{ entityId: 45, type: EnumEntityDeliveryItem.instrument }]);

  catalog.vm.$emit(
    'unmount-change-entity-type',
    EnumEntityDeliveryItem.material
  );
  await wrapper.vm.$nextTick();
  expect(attached()).toBe(false);
  expect(getMaterialPurchaseAttachment).not.toHaveBeenCalled();

  wrapper
    .getComponent(DeliveryChoosedTable)
    .vm.$emit('unmount-delete-item', [45, EnumEntityDeliveryItem.instrument]);
  catalog.vm.$emit(
    'unmount-change-entity-type',
    EnumEntityDeliveryItem.material
  );
  await wrapper.vm.$nextTick();
  expect(attached()).toBe(true);
  catalog.vm.$emit('unmount-select', {
    id: 21,
    name: 'Монитор',
    units_measurement: [{ unitTypeId: 1, convertRate: 1, isBase: true }]
  });
  await wrapper.vm.$nextTick();
  await wrapper.get('button[data-testid$="-ButtonChoose"]').trigger('click');
  await flushPromises();
  expect(
    wrapper.getComponent({ name: 'SupplierOrderDistribution' }).props('items')
  ).toMatchObject([{ entityId: 21, type: EnumEntityDeliveryItem.material }]);
  expect(catalog.props('disableEntityTypeSwitch')).toBe(true);
  expect(compareMaterialPurchaseSuppliers).toHaveBeenLastCalledWith([21]);
});

it('сохраняет отдельные заказы с нужными заявками и повторяет только отклонённый заказ', async (): Promise<void> => {
  const materials = [21, 22].map(id => ({
    id,
    name: `Материал ${id}`,
    ban: false,
    quantity: id === 21 ? 3 : 4,
    units_measurement: [{ unitTypeId: 1, convertRate: 1, isBase: true }]
  }));
  vi.mocked(getMaterialPurchaseAttachment).mockResolvedValueOnce({
    materials,
    requests: materials.map(({ id }) => ({
      id: id + 100,
      name: `Заявка ${id}`,
      createdAt: '2026-12-22T09:00:00Z',
      updatedAt: '2026-12-22T09:00:00Z',
      materialIds: [id]
    }))
  });
  vi.mocked(compareMaterialPurchaseSuppliers).mockResolvedValue({
    materials,
    suppliers: [
      { materialId: 21, companyId: 7, companyName: 'Альфа', unitPrice: 12.35 },
      { materialId: 22, companyId: 8, companyName: 'Бета', unitPrice: 10 }
    ]
  });
  requests.fetchNewDeliveries
    .mockResolvedValueOnce({ id: 33, number_order: '33' })
    .mockRejectedValueOnce(new ClientError(400, 'Исправьте реквизиты'))
    .mockResolvedValueOnce({ id: 34, number_order: '34' });
  const wrapper = mount(ModalAddProviderOrderSupply, {
    props: { open: true, purchaseRequestIds: [121, 122] },
    ...supplierModalMountOptions
  });
  await flushPromises();
  const distribution = wrapper.getComponent({
    name: 'SupplierOrderDistribution'
  });
  const form = wrapper.getComponent({ name: 'TemplateItemModal' });
  distribution.vm.$emit('assign', 21, { id: 7, name: 'Альфа' });
  distribution.vm.$emit('assign', 22, { id: 8, name: 'Бета' });
  distribution.vm.$emit('set-account', 7, 'А-1');
  await flushPromises();

  form.vm.$emit('unmount-save');
  await flushPromises();
  expect(useNotificationsStore().getUserActionNotified).toContainEqual(
    expect.objectContaining({
      message: 'Бета — укажите номер счёта.',
      type: 'w'
    })
  );
  expect(wrapper.text()).not.toContain('укажите номер счёта');
  expect(requests.fetchNewDeliveries).not.toHaveBeenCalled();

  distribution.vm.$emit('set-account', 8, 'Б-2');
  distribution.vm.$emit('set-nds', 8, 10);
  await flushPromises();

  form.vm.$emit('unmount-save');
  await flushPromises();
  expect(wrapper.emitted('unmount-create')).toEqual([
    [{ id: 33, number_order: '33' }]
  ]);
  expect(wrapper.emitted('unmount-close')).toBeUndefined();
  expect(requests.fetchNewDeliveries).toHaveBeenNthCalledWith(
    1,
    expect.objectContaining({
      companyId: 7,
      count: 44.46,
      numberCheck: 'А-1',
      materialPurchaseRequestIds: [121],
      positions: [
        expect.objectContaining({ materialId: 21, orderedQuantity: 3 })
      ]
    })
  );
  expect(requests.fetchNewDeliveries).toHaveBeenNthCalledWith(
    2,
    expect.objectContaining({
      companyId: 8,
      count: 44,
      nds: 10,
      numberCheck: 'Б-2',
      materialPurchaseRequestIds: [122],
      positions: [
        expect.objectContaining({ materialId: 22, orderedQuantity: 4 })
      ]
    })
  );

  distribution.vm.$emit('set-account', 8, 'Б-3');
  await flushPromises();
  form.vm.$emit('unmount-save');
  await flushPromises();
  expect(requests.fetchNewDeliveries).toHaveBeenCalledTimes(3);
  expect(requests.fetchNewDeliveries).toHaveBeenNthCalledWith(
    3,
    expect.objectContaining({
      companyId: 8,
      numberCheck: 'Б-3',
      materialPurchaseRequestIds: [122]
    })
  );
  expect(wrapper.emitted('unmount-create')).toHaveLength(2);
  expect(wrapper.emitted('unmount-close')).toHaveLength(1);
});

describe('Суммы при создании заказа поставщика', () => {
  it('подставляет сохранённую себестоимость из каталога и списка дефицита', async (): Promise<void> => {
    const wrapper = mount(OrderForm, mountOptions);
    const form = wrapper.vm;
    const first = {
      id: 938,
      name: 'Насос аксиально-поршневой',
      units_measurement: [{ unitTypeId: 1, convertRate: 1, isBase: true }]
    };
    const catalogMaterial = { ...first, costPrice: 55 };
    const deficitMaterial = {
      ...first,
      id: 1742,
      name: 'Насос шестеренный',
      cost_price: '40.00'
    };

    form.addDeliveryItem(catalogMaterial as ModelMaterial);
    form.addDeliveryItem(deficitMaterial as ModelMaterial);
    const [firstItem, secondItem] = form.stateDilveryTable.items;
    await flushPromises();

    await wrapper
      .get(
        '[data-testid="DeliveryChoosedTable-Row0-TdCount-InputNumber-Input"]'
      )
      .setValue('3');
    await wrapper
      .get(
        '[data-testid="DeliveryChoosedTable-Row1-TdCount-InputNumber-Input"]'
      )
      .setValue('4');

    expect(requests.fetchDeliveryMaterialPrices).not.toHaveBeenCalled();
    expect(
      wrapper.get<HTMLInputElement>(
        '[data-testid="DeliveryChoosedTable-Row0-TdSum-InputNumber-Input"]'
      ).element.value
    ).toBe('165');
    expect(
      wrapper.get<HTMLInputElement>(
        '[data-testid="DeliveryChoosedTable-Row1-TdSum-InputNumber-Input"]'
      ).element.value
    ).toBe('160');
    expect(form.totalAmount).toBe(390);

    requests.fetchDeliveryMaterialPrices.mockRejectedValueOnce(
      new Error('Цены поставщика временно недоступны')
    );
    form.unmountChangeProvider({ id: 7, name: 'Поставщик' } as NonNullable<
      typeof form.state.company
    >);
    await flushPromises();

    expect(requests.fetchDeliveryMaterialPrices).toHaveBeenLastCalledWith(
      7,
      [938, 1742]
    );
    expect(form.getItemSum(firstItem)).toBe(165);
    expect(form.getItemSum(secondItem)).toBe(160);

    requests.fetchDeliveryMaterialPrices.mockResolvedValueOnce([
      { materialId: 938, unitPrice: 0 },
      { materialId: 1742, unitPrice: 40 }
    ]);
    form.unmountChangeProvider({ id: 8, name: 'Поставщик' } as NonNullable<
      typeof form.state.company
    >);
    await flushPromises();

    expect(form.getItemSum(firstItem)).toBe(0);
    expect(form.getItemSum(secondItem)).toBe(160);
  });

  it('обновляет автоматические суммы, сохраняет ручную правку и начисляет НДС', async (): Promise<void> => {
    const wrapper = mount(OrderForm, mountOptions);
    const item: IDeliveryItem = {
      entityId: 21,
      name: 'Материал',
      type: EnumEntityDeliveryItem.material,
      quantity: 6,
      sum: 0,
      ezType: 'кг',
      unitId: 3,
      unitsMeasurement: [{ unitTypeId: 3, convertRate: 2, isBase: false }],
      availableUnits: [{ key: 3, value: 'кг' }],
      plannedDeliveryDate: new Date('2026-12-17T00:00:00.000Z')
    };
    const form = wrapper.vm;
    form.state.numberAccount = '16';
    form.stateDilveryTable.items.push(item, { ...item, entityId: 22 });
    await flushPromises();

    expect(requests.fetchDeliveryMaterialPrices).toHaveBeenLastCalledWith(
      undefined,
      [21, 22]
    );
    const automatic = wrapper.get<HTMLInputElement>(
      '[data-testid="DeliveryChoosedTable-Row0-TdSum-InputNumber-Input"]'
    );
    const manual = wrapper.get<HTMLInputElement>(
      '[data-testid="DeliveryChoosedTable-Row1-TdSum-InputNumber-Input"]'
    );
    expect(automatic.element.value).toBe('27');
    expect(form.totalAmount).toBe(36);

    form.unmountChangeProvider({ id: 7, name: 'Поставщик' } as NonNullable<
      typeof form.state.company
    >);
    await flushPromises();
    expect(requests.fetchDeliveryMaterialPrices).toHaveBeenLastCalledWith(
      7,
      [21, 22]
    );
    expect(automatic.element.value).toBe('37.05');
    expect(manual.element.value).toBe('3');
    await manual.setValue('5,55');
    expect(form.totalAmount).toBe(51.12);

    form.unmountChangeProvider({
      id: 8,
      name: 'Другой поставщик'
    } as NonNullable<typeof form.state.company>);
    form.state.nds = 10;
    await flushPromises();
    expect(automatic.element.value).toBe('30');
    expect(manual.element.value).toBe('5.55');
    expect(form.totalAmount).toBe(39.11);

    form.unmountClearProvider();
    await flushPromises();
    expect(automatic.element.value).toBe('27');
    expect(manual.element.value).toBe('5.55');
    expect(await form.createDelivery()).toBeNull();

    form.unmountChangeProvider({
      id: 8,
      name: 'Другой поставщик'
    } as NonNullable<typeof form.state.company>);
    await flushPromises();
    form.state.nds = -10;
    expect(await form.createDelivery()).toBeNull();
    form.state.nds = 10;
    form.stateDilveryTable.items[1].sum = -1;
    expect(await form.createDelivery()).toBeNull();
    expect(requests.fetchNewDeliveries).not.toHaveBeenCalled();

    form.stateDilveryTable.items[1].sum = 5.55;
    await form.createDelivery();
    expect(requests.fetchNewDeliveries).toHaveBeenCalledWith(
      expect.objectContaining({
        companyId: 8,
        count: 39.11,
        nds: 10,
        positions: [
          expect.objectContaining({ materialId: 21, totalAmount: undefined }),
          expect.objectContaining({ materialId: 22, totalAmount: 5.55 })
        ]
      })
    );
  });
});
