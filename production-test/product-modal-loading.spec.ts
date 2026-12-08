import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { enableAutoUnmount, flushPromises, mount } from '@vue/test-utils';
import { defineComponent } from 'vue';
import { ClientError } from '@pksep/reqi';
import { IzdType, type ModelProduct } from '@pksep/zod-shared';
import ModalProduct from '@/components/BaseProduct/ModalProduct.vue';
import ModalRight from '@/UI/ModalRight.vue';
import TableShipmentOrderParent from '@/components/modals/ModalShipmentToIzed/TableShipmentOrderParent.vue';
import type { ITableShipmentOrderParentItem } from '@/components/modals/ModalShipmentToIzed/interface';

const api = vi.hoisted(() => ({
  product: vi.fn(),
  techProcess: vi.fn(),
  showMessage: vi.fn()
}));

vi.mock('@/stores/product', () => ({
  useProductStore: (): object => ({
    getAllProductById: api.product,
    getOneProductTechProcess: api.techProcess
  })
}));
vi.mock('vue-router', () => ({
  useRouter: (): object => ({ resolve: vi.fn() })
}));
vi.mock('@/utils', () => ({
  showMessage: api.showMessage,
  isAbortError: (): boolean => false
}));
vi.mock('@/extensions/items/table-specification-items', () => ({
  useSpecificationItems: (): [] => []
}));
vi.mock('@/components/FileBase/MediaSlider', () => ({
  default: { name: 'MediaSlider', template: '<div />' }
}));
vi.mock('@/components/FileBase/TableDocument', () => ({
  default: { name: 'TableDocument', template: '<div />' }
}));
vi.mock('@/components/BaseDetal/ModalTechProcess.vue', () => ({ default: {} }));
vi.mock('@/components/Specification/Specification.vue', () => ({
  default: {}
}));
vi.mock('@/components/Editor/ModalHistoryAction.vue', () => ({ default: {} }));
vi.mock('@/components/Sclad/Complect/ModalAddWaybill.vue', () => ({
  default: {}
}));

vi.mock('@/components/BaseDetal/ModalDetal.vue', () => ({
  default: { name: 'ModalDetal', template: '<div />' }
}));
vi.mock('@/components/CbEd/ModalCbed.vue', () => ({
  default: { name: 'ModalCbed', template: '<div />' }
}));
vi.mock('@/components/IssueShipment/ModalShipments.vue', () => ({
  default: { name: 'ModalShipments', template: '<div />' }
}));
vi.mock('@/components/Materials/ModalMaterialInformation.vue', () => ({
  default: { name: 'ModalMaterialInformation', template: '<div />' }
}));
vi.mock('@/extensions/use-catalog-entity-permissions', () => ({
  useCatalogEntityPermissions: (): object => ({
    canViewCatalogEntity: (): boolean => true,
    getCatalogEntityViewPermission: (): undefined => undefined
  })
}));

enableAutoUnmount(afterEach);

const global = {
  stubs: {
    YModal: defineComponent({
      props: ['open'],
      template: '<div v-if="open"><slot /></div>'
    }),
    YTooltip: { template: '<span><slot /></span>' },
    YButton: { template: '<button><slot /></button>' },
    YCheckbox: true,
    YCopyIcon: true,
    YIcon: true,
    YLoader: true,
    BaseTitle: { template: '<div><slot /></div>' },
    MediaSlider: true,
    TableDocument: true,
    Specification: true,
    ModalTechProcess: true,
    ModalHistoryAction: true,
    ModalAddWaybill: true
  }
};

/** Возвращает данные карточки с различимым наименованием. */
function product(id = 800): Partial<ModelProduct> {
  return {
    id,
    name: `Изделие ${id}`,
    articl: 'КПН30РП800',
    documents: [],
    characteristic: [],
    parametrs: [],
    materialList: [],
    listPokDet: [],
    listDetal: [],
    listCbed: []
  };
}

beforeEach((): void => {
  vi.clearAllMocks();
  api.product.mockReset().mockResolvedValue(product());
  api.techProcess.mockReset().mockResolvedValue({ techProcesses: null });
});

describe('Карточка изделия из списка заказов', (): void => {
  it('загружает изделие, когда карточка сразу создана открытой', async (): Promise<void> => {
    const wrapper = mount(ModalProduct, {
      props: { open: true, id: 800 },
      global
    });
    await flushPromises();

    expect(api.product).toHaveBeenCalledWith(
      expect.objectContaining({ id: 800 })
    );
    expect(
      wrapper.get('[data-testid="ModalProduct-Information-CopyTitle"]').text()
    ).toBe('Изделие 800');
  });

  it('показывает загрузку до получения изделия после клика по наименованию', async (): Promise<void> => {
    let resolveProduct: (value: Partial<ModelProduct>) => void;
    api.product.mockReturnValueOnce(
      new Promise<Partial<ModelProduct>>(resolve => {
        resolveProduct = resolve;
      })
    );
    const wrapper = mount(ModalProduct, {
      props: { open: false, id: null },
      global
    });
    await wrapper.setProps({ open: true, id: 800 });

    expect(wrapper.findComponent(ModalRight).props('loader')).toBe(true);
    expect(wrapper.find('[data-testid="ModalProduct-Section"]').exists()).toBe(
      false
    );

    resolveProduct(product());
    await flushPromises();

    expect(
      wrapper.get('[data-testid="ModalProduct-Information-CopyTitle"]').text()
    ).toBe('Изделие 800');
    expect(wrapper.findComponent(ModalRight).props('loader')).toBe(false);
  });

  it('показывает ошибку без обращения к null и позволяет повторить загрузку', async (): Promise<void> => {
    api.product.mockResolvedValueOnce(null);
    const wrapper = mount(ModalProduct, {
      props: { open: false, id: null },
      global
    });
    await wrapper.setProps({ open: true, id: 800 });
    await flushPromises();

    expect(wrapper.findComponent(ModalRight).props('isError')).toBe(true);
    expect(wrapper.find('[data-testid="ModalProduct-Section"]').exists()).toBe(
      false
    );
    expect(api.techProcess).not.toHaveBeenCalled();

    wrapper.findComponent(ModalRight).vm.$emit('unmount-refresh');
    await flushPromises();

    expect(wrapper.findComponent(ModalRight).props('isError')).toBe(false);
    expect(
      wrapper.get('[data-testid="ModalProduct-Information-CopyTitle"]').text()
    ).toBe('Изделие 800');
  });

  it('сохраняет карточку, если ответ отдельного запроса техпроцесса пуст', async (): Promise<void> => {
    api.techProcess.mockResolvedValueOnce(null);
    const wrapper = mount(ModalProduct, {
      props: { open: false, id: null },
      global
    });
    await wrapper.setProps({ open: true, id: 800 });
    await flushPromises();

    expect(wrapper.findComponent(ModalRight).props('isError')).toBe(false);
    expect(
      wrapper.get('[data-testid="ModalProduct-Information-CopyTitle"]').text()
    ).toBe('Изделие 800');
  });

  it('не показывает предыдущее изделие при ошибке загрузки другого', async (): Promise<void> => {
    const wrapper = mount(ModalProduct, {
      props: { open: false, id: null },
      global
    });
    await wrapper.setProps({ open: true, id: 800 });
    await flushPromises();
    await wrapper.setProps({ open: false });
    api.product.mockRejectedValueOnce(
      new ClientError(404, 'Изделие не найдено')
    );
    await wrapper.setProps({ open: true, id: 1200 });
    await flushPromises();

    expect(wrapper.findComponent(ModalRight).props('isError')).toBe(true);
    expect(wrapper.text()).not.toContain('Изделие 800');
  });

  it('загружает выбранное изделие при смене id в открытой карточке', async (): Promise<void> => {
    const wrapper = mount(ModalProduct, {
      props: { open: false, id: null },
      global
    });
    await wrapper.setProps({ open: true, id: 800 });
    await flushPromises();
    api.product.mockResolvedValueOnce(product(1200));
    await wrapper.setProps({ id: 1200 });
    await flushPromises();

    expect(api.product).toHaveBeenLastCalledWith(
      expect.objectContaining({ id: 1200 })
    );
    expect(
      wrapper.get('[data-testid="ModalProduct-Information-CopyTitle"]').text()
    ).toBe('Изделие 1200');
  });

  it('игнорирует поздний ответ предыдущего открытия того же изделия', async (): Promise<void> => {
    let resolveOld: (value: Partial<ModelProduct>) => void;
    api.product.mockReturnValueOnce(
      new Promise<Partial<ModelProduct>>(resolve => {
        resolveOld = resolve;
      })
    );
    const wrapper = mount(ModalProduct, {
      props: { open: false, id: null },
      global
    });
    await wrapper.setProps({ open: true, id: 800 });
    await wrapper.setProps({ open: false });
    api.product.mockResolvedValueOnce({
      ...product(),
      name: 'Обновлённое изделие'
    });
    await wrapper.setProps({ open: true });
    await flushPromises();
    resolveOld({ ...product(), name: 'Устаревшее изделие' });
    await flushPromises();

    expect(
      wrapper.get('[data-testid="ModalProduct-Information-CopyTitle"]').text()
    ).toBe('Обновлённое изделие');
    expect(api.techProcess).toHaveBeenCalledTimes(1);
  });

  it('не завершает новую загрузку при поздней ошибке предыдущего запроса', async (): Promise<void> => {
    let rejectOld: (error: Error) => void;
    let resolveCurrent: (value: Partial<ModelProduct>) => void;
    api.product.mockReturnValueOnce(
      new Promise((_, reject) => {
        rejectOld = reject;
      })
    );
    const wrapper = mount(ModalProduct, {
      props: { open: false, id: null },
      global
    });
    await wrapper.setProps({ open: true, id: 800 });
    await wrapper.setProps({ open: false });
    api.product.mockReturnValueOnce(
      new Promise<Partial<ModelProduct>>(resolve => {
        resolveCurrent = resolve;
      })
    );
    await wrapper.setProps({ open: true, id: 1200 });
    rejectOld(new ClientError(404, 'Ошибка старого запроса'));
    await flushPromises();

    expect(wrapper.findComponent(ModalRight).props()).toMatchObject({
      loader: true,
      isError: false
    });
    expect(api.showMessage).not.toHaveBeenCalled();

    resolveCurrent(product(1200));
    await flushPromises();
    expect(
      wrapper.get('[data-testid="ModalProduct-Information-CopyTitle"]').text()
    ).toBe('Изделие 1200');
  });

  it('открывает карточку по идентификатору изделия, а не заказа 5151', async (): Promise<void> => {
    const item: ITableShipmentOrderParentItem = {
      id: 5151,
      entityId: 800,
      type: IzdType.product,
      loadedId: '5151-800',
      designation: '',
      name: 'КПН30РП800',
      image: '',
      numberCustomerOrder: '26-5151 /0',
      dateOrderd: '',
      plannedShipmentDate: '',
      warehouseReadinessDate: '',
      calculatedCreateTime: '',
      entityCalculatedCreateTime: '',
      countOnOrder: 1,
      demand: 1,
      deficitOnOrder: -1,
      neo4jChildrens: [],
      childrens: [],
      isRelative: false,
      attention: false,
      discontinued: false,
      description: ''
    };
    const wrapper = mount(TableShipmentOrderParent, {
      props: { items: [item] },
      global: {
        ...global,
        directives: { 'permission-disabled': {}, 'number-colored': {} },
        stubs: {
          ...global.stubs,
          ModalProduct: {
            name: 'ModalProduct',
            props: ['open', 'id'],
            template: '<div />'
          },
          teleport: true,
          YTable: { template: '<table><slot name="body" /></table>' },
          YTableTd: { template: '<td><slot /></td>' },
          TableNameCell: { template: '<span><slot /></span>' },
          TableImage: true,
          TableParentRow: {
            props: ['item', 'prefix'],
            template:
              '<tbody><tr><slot :item="item" :lvl="1" :prefix="1" :is-open="false" :count-open-rowspan-by-children="1" /></tr></tbody>'
          }
        }
      }
    });
    await wrapper
      .get('[data-testid="TableShipmentOrderParent-Row5151-Name"]')
      .trigger('click');
    await flushPromises();

    expect(
      wrapper.findComponent({ name: 'ModalProduct' }).props()
    ).toMatchObject({ open: true, id: 800 });
  });
});
