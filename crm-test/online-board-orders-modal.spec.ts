import { afterEach, describe, expect, it, vi } from 'vitest';
import { enableAutoUnmount, flushPromises, mount } from '@vue/test-utils';
import { defineComponent, ref, type Ref } from 'vue';
import {
  ActionEntityTypes,
  StockOrderType,
  tablesEnumConfig
} from '@pksep/zod-shared';
import OperationTable from '@/components/OnlineBoard/OperationTable.vue';
import OperationTableProduction from '@/components/OnlineBoard/OperationTableProduction.vue';

enableAutoUnmount(afterEach);

const modalMounted = vi.fn();

// Сохраняем контракт настоящего окна: при монтаже открыто, при закрытии отправляет событие.
const ordersModal = defineComponent({
  emits: ['unmount-close'],
  /** Имитирует независимое внутреннее состояние закрытия настоящего окна. */
  setup(): { open: Ref<boolean> } {
    modalMounted();
    return { open: ref(true) };
  },
  template: `<div v-if="open" data-testid="orders-modal">
    <button data-testid="close-orders" @click="open = false; $emit('unmount-close')">Закрыть</button>
  </div>`
});

describe.each([
  ['Онлайн табло', OperationTable],
  ['Онлайн табло по ПЗ', OperationTableProduction]
] as const)('%s: список заказов', (_name, component) => {
  it('остаётся закрытым после поиска и открывается повторно по действию пользователя', async (): Promise<void> => {
    modalMounted.mockClear();
    const wrapper = mount(component, {
      shallow: true,
      props: {
        items: [
          {
            id: 1,
            idx: 1,
            number: 961,
            productionTaskId: 961,
            dueData: '2026-10-26',
            entity: { id: 42, name: 'Набор', designation: 'ОПЦИЯ' },
            type_izd: ActionEntityTypes.cbed,
            workingType: StockOrderType.ass,
            operations: []
          }
        ],
        page: 0,
        searchString: '',
        workingType: StockOrderType.ass,
        totalTime: 0,
        totalTimePerItem: 0,
        totalRemainingTime: 0,
        sortArr: [tablesEnumConfig.name],
        isLoading: false
      },
      global: {
        renderStubDefaultSlot: true,
        stubs: {
          teleport: true,
          YTable: {
            template: '<div><slot name="search"/><slot name="body"/></div>'
          },
          ActionPopover: {
            props: ['options'],
            template: `<button data-testid="open-orders" @click="options.find(option => option.value === 'Список заказов').function()">Список заказов</button>`
          },
          ModalShipmentsToIzed: ordersModal,
          ModalCbed: true,
          ModalDetal: true,
          ModalProduct: true,
          ModalOperationPath: true,
          ModalOperationPathMetaloworking: true,
          ModalOperationByPt: true,
          ModalOneProductionTaskNew: true
        }
      }
    });

    expect(wrapper.find('[data-testid="orders-modal"]').exists()).toBe(false);
    await wrapper.get('[data-testid="open-orders"]').trigger('click');
    await flushPromises();
    expect(wrapper.find('[data-testid="orders-modal"]').exists()).toBe(true);
    expect(modalMounted).toHaveBeenCalledTimes(1);

    await wrapper.get('[data-testid="close-orders"]').trigger('click');
    expect(wrapper.find('[data-testid="orders-modal"]').exists()).toBe(false);

    // Поиск вызывает у страницы цикл загрузки; таблица должна сохранить закрытое состояние.
    wrapper.getComponent({ name: 'YSearch' }).vm.$emit('enter', 'Набор');
    expect(wrapper.emitted('unmount-search')?.at(-1)).toEqual(['Набор']);
    await wrapper.setProps({ isLoading: true });
    await wrapper.setProps({ isLoading: false });
    await flushPromises();
    expect(wrapper.find('[data-testid="orders-modal"]').exists()).toBe(false);
    expect(modalMounted).toHaveBeenCalledTimes(1);

    await wrapper.get('[data-testid="open-orders"]').trigger('click');
    await flushPromises();
    expect(wrapper.find('[data-testid="orders-modal"]').exists()).toBe(true);
    expect(modalMounted).toHaveBeenCalledTimes(2);
  });
});
