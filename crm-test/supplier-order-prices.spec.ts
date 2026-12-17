import { enableAutoUnmount, flushPromises, mount } from '@vue/test-utils';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { defineComponent, h } from 'vue';
import { EnumEntityDeliveryItem, type ModelMaterial } from '@pksep/zod-shared';
import type { IDeliveryItem } from '@/components/Delivery/interface';
import DeliveryChoosedTable from '@/components/Delivery/DeliveryChoosedTable.vue';
import useDeliverySupplyForm from '@/components/Sclad/OrderSuppliers/extensions/use-delivery-supply-form';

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

vi.mock('@/stores/edizm', async () => {
  const { ref } = await import('vue');

  return {
    useEdizmStore: () => ({
      allTypeEdizm: ref([
        {
          name: 'Quantitative units',
          edizm: [{ id: 1, short_name: 'pcs' }]
        }
      ])
    })
  };
});

enableAutoUnmount(afterEach);
beforeEach(() => vi.clearAllMocks());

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
