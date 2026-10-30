import { beforeEach, afterEach, describe, expect, it, vi } from 'vitest';
import { enableAutoUnmount, flushPromises, mount } from '@vue/test-utils';
import { defineComponent } from 'vue';
import { EntityTypes, IzdType } from '@pksep/zod-shared';
import ModalStartProduction from '@/components/Sclad/ModalStartProduction.vue';
import ModalAddStockOrderSupply from '@/components/Sclad/OrderSuppliers/ModalAddStockOrderSupply.vue';
import { usePermissionsStore } from '@/stores/permissions';

const mocks = vi.hoisted(() => ({
  create: vi.fn(),
  createDeficit: vi.fn(),
  deficit: vi.fn(),
  showMessage: vi.fn()
}));

vi.mock('@/utils', () => ({ showMessage: mocks.showMessage }));
vi.mock('@/stores/stock-order', () => ({
  useStockOrderStore: () => ({
    fetchStockOrdersCount: vi.fn().mockResolvedValue(1),
    fetchCreateStockOrder: mocks.create,
    fetchCreateDeficitStockOrder: mocks.createDeficit
  })
}));
vi.mock('@/stores/supply', () => ({
  useSupplyStore: () => ({
    getNewNumberOrder: vi.fn().mockResolvedValue('26-1')
  })
}));
vi.mock('@/api/product', () => ({
  default: () => ({ fetchDeficit: mocks.deficit })
}));
vi.mock('@/api/cbed', () => ({
  default: () => ({ fetchPaginateDeficit: mocks.deficit })
}));
vi.mock('@/api/detal', () => ({
  default: () => ({ fetchDetalDeficit: mocks.deficit })
}));
vi.mock('@/components/BaseDetal/ModalDetal.vue', () => ({
  default: { template: '<div />' }
}));
vi.mock('@/components/BaseProduct/ModalProduct.vue', () => ({
  default: { template: '<div />' }
}));
vi.mock('@/components/CbEd/ModalCbed.vue', () => ({
  default: { template: '<div />' }
}));
vi.mock(
  '@/components/Sclad/OrderSuppliers/extensions/use-stock-order-supply-table',
  () => ({
    default: () => ({
      callPagination: vi.fn(),
      fetchEntities: vi.fn().mockResolvedValue(undefined),
      resetFilter: vi.fn(),
      state: {
        items: [1, 2].map(id => ({
          id,
          type: EntityTypes.detal,
          name: `Деталь ${id}`,
          designation: `Д-${id}`,
          orderedFromCompany: 0,
          minRemeining: 0
        }))
      }
    })
  })
);

const calendar = defineComponent({
  name: 'ReadinessCalendar',
  props: ['setDate'],
  emits: ['change'],
  template: '<button type="button" />'
});
const numberInput = defineComponent({
  name: 'QuantityInput',
  props: ['modelValue', 'size'],
  emits: ['update:modelValue'],
  template: '<input />'
});
const global = {
  renderStubDefaultSlot: true,
  mocks: { $t: (key: string): string => key },
  directives: { 'permission-disabled': (): void => {} },
  stubs: {
    ModalRight: { template: '<div><slot/><slot name="bottom"/></div>' },
    TemplateModalOrderSuppliers: {
      props: ['actionDisabled'],
      emits: ['unmount-save'],
      template:
        '<div><slot/><button data-testid="save" :disabled="actionDisabled" @click="$emit(\'unmount-save\')">Создать</button></div>'
    },
    StockOrderSupplyTable: {
      inheritAttrs: false,
      emits: ['unmount-select'],
      template:
        '<button data-testid="select" @click="$emit(\'unmount-select\', [1, 2])">Выбрать позиции</button>'
    },
    YTable: { template: '<div><slot name="head"/><slot name="body"/></div>' },
    YHeadTableRow: { template: '<div><slot/></div>' },
    YTableRow: { template: '<div><slot/></div>' },
    YTableTh: { template: '<div><slot/></div>' },
    YTableTd: { template: '<div><slot/></div>' },
    YButton: { template: '<button><slot/></button>' },
    YCalendar: calendar,
    YInputNumber: numberInput,
    YIcon: true,
    YTextarea: true,
    YTooltip: { template: '<span><slot/></span>' },
    TableNameCell: { template: '<span><slot/></span>' },
    ContrastBlock: { template: '<div><slot/></div>' },
    Loader: true,
    teleport: true
  }
};

enableAutoUnmount(afterEach);

beforeEach((): void => {
  vi.clearAllMocks();
  mocks.create.mockResolvedValue({ id: 100 });
  mocks.createDeficit.mockResolvedValue({ id: 100 });
  mocks.deficit.mockResolvedValue({
    rows: [1, 2].map(id => ({
      id,
      name: `Деталь ${id}`,
      designation: `Д-${id}`,
      myQuantity: id === 1 ? 2 : 0,
      deficit_by_sclad: id === 1 ? 2 : 0,
      quantity: 0,
      production_ordered: 0
    }))
  });
  usePermissionsStore().$patch({
    _available: true,
    _permissionKeys: ['warehouse.supplier-orders:create']
  });
});

describe('Обязательная дата готовности склада', () => {
  it.each([IzdType.product, IzdType.cbed, IzdType.detal])(
    'останавливает запуск из дефицита %s без даты и отправляет выбранную дату',
    async type => {
      const wrapper = mount(ModalStartProduction, {
        props: { open: true, parametrs: { type, izd: [{ id: 1 }, { id: 2 }] } },
        global
      });
      await flushPromises();
      const submit = wrapper.get(
        '[data-testid="ModalStartProduction-ComplectationTable-InProduction"]'
      );

      await submit.trigger('click');
      expect(mocks.showMessage).toHaveBeenCalledWith(
        '',
        expect.stringContaining('Укажите дату'),
        'w'
      );
      expect(mocks.createDeficit).not.toHaveBeenCalled();

      const date = new Date('2026-11-04T12:00:00.000Z');
      // Для сборок количество приходит из расчёта дефицита, для остальных — из myQuantity.
      const inputs = wrapper.findAllComponents(numberInput);
      inputs[0].vm.$emit('update:modelValue', 2);
      inputs[1].vm.$emit('update:modelValue', 0);
      wrapper.findAllComponents(calendar)[0].vm.$emit('change', date);
      await flushPromises();
      await submit.trigger('click');
      await flushPromises();

      expect(mocks.createDeficit).toHaveBeenCalledWith(
        expect.objectContaining({
          workersComplect: [
            expect.objectContaining({
              object_id: 1,
              my_kolvo: 2,
              warehouseReadinessDate: date.toISOString()
            })
          ]
        })
      );
      expect(wrapper.emitted('unmount-save')).toHaveLength(1);
    }
  );

  it.each([null, new Date(NaN)])(
    'не запускает дефицит после очистки или повреждения даты %s',
    async value => {
      const wrapper = mount(ModalStartProduction, {
        props: {
          open: true,
          parametrs: { type: IzdType.detal, izd: [{ id: 1 }] }
        },
        global
      });
      await flushPromises();
      const input = wrapper.findAllComponents(calendar)[0];
      input.vm.$emit('change', new Date('2026-11-04T12:00:00.000Z'));
      input.vm.$emit('change', value);
      await wrapper
        .get(
          '[data-testid="ModalStartProduction-ComplectationTable-InProduction"]'
        )
        .trigger('click');

      expect(mocks.createDeficit).not.toHaveBeenCalled();
      expect(mocks.showMessage).toHaveBeenCalledWith(
        '',
        expect.stringContaining('Укажите дату'),
        'w'
      );
    }
  );

  it('сохраняет дату и количество в форме заказа и уведомляет после очистки календаря', async (): Promise<void> => {
    const wrapper = mount(ModalAddStockOrderSupply, {
      props: { open: true, typeItem: EntityTypes.detal },
      global
    });
    await flushPromises();
    await wrapper.get('[data-testid="select"]').trigger('click');
    await wrapper
      .get('[data-tour-id="ModalAddStockOrderSupply-Button-Vybrat-1"]')
      .trigger('click');
    const quantity = wrapper.findAllComponents(numberInput)[0];
    quantity.vm.$emit('update:modelValue', 2);
    await flushPromises();

    await wrapper.get('[data-testid="save"]').trigger('click');
    await flushPromises();
    expect(mocks.create).not.toHaveBeenCalled();
    expect(mocks.showMessage).toHaveBeenCalledWith(
      '',
      expect.stringContaining('Укажите дату'),
      'w'
    );

    const input = wrapper.findAllComponents(calendar)[0];
    const date = new Date('2026-11-04T12:00:00.000Z');
    input.vm.$emit('change', date);
    quantity.vm.$emit('update:modelValue', 3);
    await flushPromises();
    expect(input.props('setDate')).toEqual(date);
    input.vm.$emit('change', null);
    await wrapper.get('[data-testid="save"]').trigger('click');
    await flushPromises();
    expect(mocks.create).not.toHaveBeenCalled();

    input.vm.$emit('change', date);
    await wrapper.get('[data-testid="save"]').trigger('click');
    await flushPromises();
    expect(mocks.create).toHaveBeenCalledWith(
      expect.objectContaining({
        workersComplect: [
          {
            object_id: 1,
            my_kolvo: 3,
            warehouseReadinessDate: date.toISOString()
          }
        ]
      })
    );
    expect(wrapper.emitted('unmount-create-stock-order')).toHaveLength(1);
    expect(wrapper.emitted('unmount-close')).toHaveLength(1);
  });
});
