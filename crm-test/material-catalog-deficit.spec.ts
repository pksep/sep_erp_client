import { enableAutoUnmount, flushPromises, mount } from '@vue/test-utils';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { reactive } from 'vue';
import { EnumEntityDeliveryItem } from '@pksep/zod-shared';
import RecourcesRepresintation from '@/components/Recources/RecourcesRepresintation.vue';
import ModalAddOrder from '@/components/Sclad/OrderSuppliers/ModalAddOrder.vue';
import ModalAddProviderOrderSupply from '@/components/Sclad/OrderSuppliers/ModalAddProviderOrderSupply.vue';
import { modalAddProviderOrderSupplyTour } from '@/components/Sclad/OrderSuppliers/modal-add-provider-order-supply.tour';
import { useEdizmStore } from '@/stores/edizm';
import { usePermissionsStore } from '@/stores/permissions';
import { deficitmaterialTour } from '@/views/Sclad/DeficitMaterial/deficit-material.tour';
import type { TMaterialTablePagination } from '@/extensions/interface/material-table';

const calls = vi.hoisted(() => ({
  fetchAllTypeMaterialPagination: vi.fn().mockResolvedValue({
    rows: [
      { id: 8, name: 'Подшипники', materialCounts: { total: 3, deficit: 2 } }
    ],
    count: 1
  }),
  fetchAllSubtypeMaterialPagination: vi.fn().mockResolvedValue({
    rows: [
      { id: 21, name: 'Шариковый', materialCounts: { total: 3, deficit: 2 } }
    ],
    count: 1
  }),
  fetchMaterialPagination: vi
    .fn()
    .mockImplementation(async (dto: TMaterialTablePagination) => {
      const rows = [
        { id: 1, name: 'Материал 1', quantity: 12, deficit: -4 },
        { id: 2, name: 'Материал 2', quantity: 0, deficit: -2 },
        { id: 3, name: 'Материал 3', quantity: 0, deficit: 0 },
        { id: 70, name: 'Уже выбран' }
      ].filter(
        item =>
          !dto.excludedMaterialIds?.includes(item.id) &&
          (!dto.filterByDeficit || item.id !== 3)
      );

      return { rows, count: rows.length };
    })
}));

vi.mock('@/api/materials', () => ({ default: () => calls }));

vi.mock('@/extensions/use-instrument-table', () => ({
  useInstrumentTable: () =>
    reactive({
      allInstruments: [],
      allTypeInstrument: [],
      allSubtypeInstrument: [],
      allInstrumentCount: 0,
      allTypeInstrumentCount: 0,
      allSubtypeInstrumentCount: 0,
      fetchAllInstrumentPagination: vi.fn(),
      fetchAllTypeInstrumentPagination: vi.fn(),
      fetchAllSubtypeInstrumentPagination: vi.fn()
    })
}));

enableAutoUnmount(afterEach);

beforeEach((): void => {
  vi.clearAllMocks();
});

describe('База сущностей в режиме материалов', () => {
  it('открывает разные каталоги из двух карточек заказа поставщику', async (): Promise<void> => {
    vi.spyOn(useEdizmStore(), 'getAllTypeEdizm').mockResolvedValue([]);
    usePermissionsStore().$patch({
      _available: true,
      _permissionKeys: ['warehouse.supplier-orders:create']
    });

    const wrapper = mount(ModalAddOrder, {
      props: { open: true },
      global: {
        mocks: { $t: (key: string) => key },
        directives: { 'permission-disabled': () => {} },
        stubs: {
          BaseModal: { template: '<main><slot/></main>' },
          TemplateItemModal: {
            props: ['open'],
            template:
              '<section v-if="open"><slot name="title"/><slot/></section>'
          },
          ModalAddStockOrderSupply: true,
          ModalEquipment: true,
          ModalInventary: true,
          ModalInstrumentInformation: true,
          ModalMaterialInformation: true
        }
      }
    });

    const card = wrapper.get(
      '[data-testid="ModalAddOrder-Content-ProviderCard"]'
    );
    expect(card.text()).toBe('Поставщик');
    expect(wrapper.findAll('.modal-create-order-supliers__card')).toHaveLength(
      5
    );
    await card.trigger('click');
    await flushPromises();

    const switches = wrapper.get(
      '[data-tour-id="RecourcesRepresintation-TypesEntity"]'
    );
    expect(switches.findAll('li').map(item => item.text())).toEqual([
      'Инструмент',
      'Оборудование',
      'Техника и инвентарь'
    ]);
    expect(switches.get('.switch-yui-kit-active').text()).toBe('Инструмент');
    expect(
      wrapper.find('[data-tour-id="SupplierOrder-Distribution"]').exists()
    ).toBe(false);
    expect(
      wrapper.find('[data-tour-id="SupplierOrder-AttachRequest"]').exists()
    ).toBe(false);
    expect(calls.fetchMaterialPagination).not.toHaveBeenCalled();

    const form = wrapper.getComponent(ModalAddProviderOrderSupply);
    form.vm.$emit('unmount-close');
    form.vm.$emit('unmount-end-animation');
    await flushPromises();
    await wrapper
      .get('[data-testid="ModalAddOrder-Content-MaterialProviderCard"]')
      .trigger('click');
    await flushPromises();

    expect(
      wrapper
        .find('[data-tour-id="RecourcesRepresintation-TypesEntity"]')
        .exists()
    ).toBe(false);
    expect(
      wrapper
        .get('[data-tour-id="RecourcesRepresintation-MaterialTypes"]')
        .findAll('li')
    ).toHaveLength(4);
    expect(
      wrapper.get('[data-tour-id="SupplierOrder-Distribution"]').exists()
    ).toBe(true);
    expect(
      wrapper.get('[data-tour-id="SupplierOrder-AttachRequest"]').exists()
    ).toBe(true);
    const stock = wrapper.get(
      '[data-testid$="Table-Entity-Row-1-MaterialStock"]'
    );
    expect(stock.attributes('aria-label')).toBe(
      'Остаток на складе 12, дефицит -4'
    );
    expect(stock.get('.resources-table__count-total').classes()).toContain(
      'green-yui-kit'
    );
    expect(stock.get('.resources-table__count-deficit').classes()).toContain(
      'red-yui-kit'
    );
    expect(
      wrapper
        .get('[data-testid$="Table-Entity-Row-3-MaterialStock"]')
        .text()
        .replace(/\s/g, '')
    ).toBe('0/0');

    await stock.trigger('focus');
    const tooltip = document.body.querySelector(
      '.tooltip-yui-kit__hint[data-testid$="Table-Entity-Row-1-MaterialStockTooltip"]'
    );
    expect(tooltip?.textContent).toBe('Остаток на складе: 12\nДефицит: -4');
    await stock.trigger('blur');
    expect(calls.fetchMaterialPagination).toHaveBeenCalled();
  });

  it('по умолчанию показывает все доступные материалы и сверяет фильтр со счётчиком подтипа', async (): Promise<void> => {
    const wrapper = mount(RecourcesRepresintation, {
      attrs: { 'data-tour-id': 'ModalAddProviderOrderSupply-Main' },
      props: { dataTestid: 'Catalog', hidenIds: [70] },
      global: {
        mocks: { $t: (key: string) => key },
        stubs: {
          ModalEquipment: true,
          ModalInventary: true,
          ModalInstrumentInformation: true,
          ModalMaterialInformation: true
        }
      }
    });
    await flushPromises();

    const checkbox = wrapper.get<HTMLInputElement>(
      '[data-testid="Catalog-DeficitOnly"]'
    );
    const subtype = wrapper.get(
      '[data-testid="Catalog-RecourcesTables-Table-Subtype-Row-21"]'
    );
    const resultRows = () =>
      wrapper.findAll(
        'tr[data-testid^="Catalog-RecourcesTables-Table-Entity-Row-"]'
      );

    expect(checkbox.element.type).toBe('checkbox');
    expect(
      checkbox.element.parentElement?.previousElementSibling?.textContent?.trim()
    ).toBe('Показывать дефицитные');
    expect(checkbox.element.checked).toBe(false);
    expect(resultRows()).toHaveLength(3);
    expect(wrapper.find('[data-testid$="-MaterialStock"]').exists()).toBe(
      false
    );
    const counts = subtype.get('.resources-table__counts');
    expect(counts.text().replace(/\s/g, '')).toBe('3/2');
    expect(counts.get('.resources-table__count-total').classes()).toContain(
      'green-yui-kit'
    );
    expect(counts.get('.resources-table__count-deficit').classes()).toContain(
      'red-yui-kit'
    );
    expect(counts.element.previousElementSibling?.textContent?.trim()).toBe(
      'Шариковый'
    );
    expect(counts.attributes('title')).toBeUndefined();
    const countsStep = modalAddProviderOrderSupplyTour.find(
      step => step.content.title === 'Количество материалов'
    );
    expect(countsStep).toBeDefined();
    expect(
      wrapper.element.querySelector(countsStep!.attachTo.element)
    ).not.toBeNull();

    const tooltip = () =>
      document.body.querySelector(
        '.tooltip-yui-kit__hint[data-testid="Catalog-RecourcesTables-Table-Subtype-Row-21-MaterialCountsTooltip"]'
      );
    await counts.trigger('mouseenter');
    expect(tooltip()?.classList.contains('tooltip-yui-kit__hint_black')).toBe(
      true
    );
    expect(
      tooltip()?.classList.contains('tooltip-yui-kit__hint_top-center')
    ).toBe(true);
    expect(tooltip()?.textContent).toBe(
      'Всего материалов: 3\nС дефицитом на складе: 2'
    );
    await counts.trigger('mouseleave');
    expect(tooltip()).toBeNull();

    const countAnchor = counts.get(
      '[data-tour-id="RecourcesTable-MaterialCounts"]'
    );
    await countAnchor.trigger('focus');
    expect(tooltip()).not.toBeNull();
    await countAnchor.trigger('blur');
    expect(tooltip()).toBeNull();

    expect(
      wrapper
        .get(
          '[data-testid="Catalog-RecourcesTables-Table-Type-Row-8-MaterialCounts"]'
        )
        .text()
        .replace(/\s/g, '')
    ).toBe('3/2');

    await subtype.trigger('click');
    await flushPromises();
    await checkbox.setValue(true);
    await flushPromises();

    expect(calls.fetchMaterialPagination).toHaveBeenLastCalledWith(
      expect.objectContaining({
        page: 0,
        subtypeMaterialId: 21,
        filterByDeficit: true,
        excludedMaterialIds: [70]
      })
    );
    expect(resultRows()).toHaveLength(
      Number(subtype.get('.resources-table__count-deficit').text())
    );

    await checkbox.setValue(false);
    await flushPromises();
    expect(resultRows()).toHaveLength(3);

    const materialLoads = calls.fetchMaterialPagination.mock.calls.length;
    await wrapper.setProps({ switchesType: [EnumEntityDeliveryItem.material] });
    await flushPromises();
    expect(resultRows()).toHaveLength(3);
    expect(calls.fetchMaterialPagination).toHaveBeenCalledTimes(materialLoads);
    expect(
      wrapper.get('[data-testid="Catalog-SwitchTypesEntity"]').text()
    ).toBe('Материалы');
    await wrapper.setProps({ switchesType: undefined });

    await wrapper
      .get('[data-testid="Catalog-SwitchTypesEntity-Item1"]')
      .trigger('click');
    await flushPromises();
    expect(wrapper.find('[data-testid="Catalog-DeficitOnly"]').exists()).toBe(
      false
    );
    expect(wrapper.find('.resources-table__counts').exists()).toBe(false);
    expect(
      wrapper.element.querySelector(countsStep!.attachTo.element)
    ).toBeNull();

    await wrapper.setProps({ switchesType: [EnumEntityDeliveryItem.material] });
    await flushPromises();
    expect(wrapper.get('[data-testid="Catalog-DeficitOnly"]').exists()).toBe(
      true
    );
  });

  it('показывает счётчики типов и подтипов в двухколоночном режиме страницы дефицита', async (): Promise<void> => {
    const wrapper = mount(RecourcesRepresintation, {
      attrs: { 'data-tour-id': 'DeficitMaterial-RecourcesRepresintation' },
      props: {
        dataTestid: 'DeficitCatalog',
        type: 'contrast',
        isShowEntity: false,
        switchesType: [EnumEntityDeliveryItem.material]
      },
      global: {
        stubs: {
          ModalEquipment: true,
          ModalInventary: true,
          ModalInstrumentInformation: true,
          ModalMaterialInformation: true
        }
      }
    });
    await flushPromises();

    const countsRequest = expect.objectContaining({
      includeMaterialCounts: true
    });
    expect(calls.fetchAllTypeMaterialPagination).toHaveBeenCalledWith(
      countsRequest
    );
    expect(calls.fetchAllSubtypeMaterialPagination).toHaveBeenCalledWith(
      countsRequest
    );
    expect(calls.fetchMaterialPagination).not.toHaveBeenCalled();
    expect(
      wrapper.find('[data-testid="DeficitCatalog-DeficitOnly"]').exists()
    ).toBe(false);
    expect(
      wrapper
        .findAll('.resources-table__counts')
        .map(item => item.text().replace(/\s/g, ''))
    ).toEqual(['3/2', '3/2']);
    const countsStep = deficitmaterialTour.find(
      step => step.content.title === 'Количество материалов'
    );
    expect(countsStep).toBeDefined();
    expect(
      wrapper.element.querySelector(countsStep!.attachTo.element)
    ).not.toBeNull();
  });
});
