import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { enableAutoUnmount, flushPromises, mount } from '@vue/test-utils';
import { createMemoryHistory, createRouter } from 'vue-router';
import { RevisionEntityTypes } from '@pksep/zod-shared';
import ModalRevision from '@/components/Sclad/Revision/ModalRevision.vue';
import TableRevisionPagination from '@/components/Sclad/Revision/TableRevisionPagination.vue';
import { usePermissionsStore } from '@/stores/permissions';
import { $tt } from '@/utils/translate';

const { fetchRemainsPagination, putRemains, showMessage } = vi.hoisted(() => ({
  fetchRemainsPagination: vi.fn(),
  putRemains: vi.fn(),
  showMessage: vi.fn()
}));

vi.mock('@/api/sclad', () => ({
  default: () => ({ fetchRemainsPagination, putRemains })
}));

vi.mock('@/utils', () => ({
  showMessage,
  isAbortError: () => false,
  toPascalCase: (value: string): string => value
}));

enableAutoUnmount(afterEach);

const stubs = {
  ModalRight: {
    props: ['open'],
    template: '<section v-if="open"><slot name="title"/><slot/></section>'
  },
  YTable: {
    template:
      '<div><slot name="head"/><slot name="search"/><slot name="body"/></div>'
  },
  YTableRow: { template: '<div><slot/></div>' },
  YTableTh: { template: '<div><slot/></div>' },
  YTableTd: { template: '<div><slot/></div>' },
  YSwitch: { name: 'YSwitch', template: '<div/>' },
  YSearch: {
    name: 'YSearch',
    emits: ['enter', 'update:modelValue'],
    template: '<input/>'
  },
  YInputNumber: {
    name: 'YInputNumber',
    props: ['modelValue', 'size'],
    emits: ['update:modelValue'],
    template:
      '<input :value="modelValue" @input="$emit(\'update:modelValue\', $event.target.value)"/>'
  },
  ModalConfirm: {
    name: 'ModalConfirm',
    props: ['open'],
    emits: ['unmount-confirm', 'unmount-close', 'unmount-end-animation'],
    template:
      '<div v-if="open" data-testid="confirm"><button @click="$emit(\'unmount-confirm\')">Подтвердить</button></div>'
  },
  ModalProduct: true,
  ModalCbed: true,
  ModalDetal: true,
  ModalMaterialInformation: true,
  ModalInstrumentInformation: true,
  ModalInformation: true,
  AlertTriangle: true,
  DiscontinuedIcon: true,
  YSkeleton: true
};

/** Поднимает окно с настоящей таблицей и отдельным URL родительской страницы. */
const mountRevision = async (
  open = true
): Promise<{
  wrapper: ReturnType<typeof mount<typeof ModalRevision>>;
  router: ReturnType<typeof createRouter>;
}> => {
  // Query родительской страницы должен сохраниться при поиске в модальном окне.
  const router = createRouter({
    history: createMemoryHistory(),
    routes: [{ path: '/', name: 'stock', component: { template: '<div/>' } }]
  });
  await router.push({ name: 'stock', query: { q: 'заказ' } });
  const wrapper = mount(ModalRevision, {
    props: { open, entityId: 42, typeObject: RevisionEntityTypes.cbed },
    global: { plugins: [router], mocks: { $tt }, stubs }
  });
  await flushPromises();

  return { wrapper, router };
};

beforeEach((): void => {
  // Фикстура содержит количество в наборах для проверки штатной валидации.
  vi.clearAllMocks();
  fetchRemainsPagination.mockResolvedValue({
    count: 1,
    rows: [{ id: 42, name: 'Сборочная единица', quantity: 10, in_kit: 3 }]
  });
  putRemains.mockResolvedValue({ count: 1, rows: [] });
  usePermissionsStore().$patch({
    _available: true,
    _permissionKeys: ['warehouse.revision:view', 'warehouse.revision:update']
  });
});

describe('Ревизия в модальном окне комплектации', () => {
  it('загружает выбранную позицию только после открытия и не показывает историю', async (): Promise<void> => {
    const { wrapper } = await mountRevision(false);
    expect(fetchRemainsPagination).not.toHaveBeenCalled();

    await wrapper.setProps({ open: true });
    await flushPromises();

    expect(fetchRemainsPagination).toHaveBeenCalledTimes(1);
    expect(fetchRemainsPagination).toHaveBeenCalledWith({
      page: 0,
      searchString: '',
      entityId: 42,
      entityType: RevisionEntityTypes.cbed
    });
    expect(wrapper.text()).toContain('Сборочная единица');
    expect(wrapper.text()).not.toContain('История изменений');
    expect(
      wrapper.findComponent({ name: 'TableHistoryRevision' }).exists()
    ).toBe(false);
  });

  it('сохраняет ограничение просмотра ревизии при открытии из комплектации', async (): Promise<void> => {
    usePermissionsStore().$patch({ _permissionKeys: [] });
    const { wrapper } = await mountRevision();

    expect(fetchRemainsPagination).not.toHaveBeenCalled();
    expect(wrapper.emitted('unmount-close')).toHaveLength(1);
  });

  it('ищет по текущему типу без фильтра позиции и сохраняет URL комплектации', async (): Promise<void> => {
    const { wrapper, router } = await mountRevision();
    wrapper.findComponent({ name: 'YSearch' }).vm.$emit('enter', ' втулка ');
    await flushPromises();

    expect(fetchRemainsPagination).toHaveBeenLastCalledWith({
      page: 0,
      searchString: 'втулка',
      entityId: null,
      entityType: RevisionEntityTypes.cbed
    });
    expect(router.currentRoute.value.query).toEqual({ q: 'заказ' });
  });

  it('переключает тип и при повторном открытии восстанавливает выбранную позицию', async (): Promise<void> => {
    const { wrapper } = await mountRevision();
    wrapper.findComponent({ name: 'YSwitch' }).vm.$emit('change', { index: 3 });
    await flushPromises();

    expect(fetchRemainsPagination).toHaveBeenLastCalledWith({
      page: 0,
      searchString: '',
      entityId: null,
      entityType: RevisionEntityTypes.material
    });

    await wrapper.setProps({ open: false });
    await wrapper.setProps({ open: true });
    await flushPromises();
    expect(fetchRemainsPagination).toHaveBeenLastCalledWith({
      page: 0,
      searchString: '',
      entityId: 42,
      entityType: RevisionEntityTypes.cbed
    });
  });

  it('проверяет количество в наборах до подтверждения и сохраняет через общий API', async (): Promise<void> => {
    const { wrapper } = await mountRevision();
    const input = wrapper.find('input[value="10"]');
    await input.setValue('2');
    await input.trigger('keyup', { key: 'Enter' });
    expect(wrapper.find('[data-testid="confirm"]').exists()).toBe(false);
    expect(putRemains).not.toHaveBeenCalled();
    expect(showMessage).toHaveBeenCalledWith(
      '',
      'Остаток на складе не может быть меньше кол-ва в наборах',
      'e'
    );

    await input.setValue('12');
    await input.trigger('keyup', { key: 'Enter' });
    expect(putRemains).not.toHaveBeenCalled();
    await wrapper.get('[data-testid="confirm"] button').trigger('click');
    await flushPromises();

    const payload = {
      quantity: 12,
      entityId: 42,
      entityType: RevisionEntityTypes.cbed,
      userId: 17
    };
    expect(putRemains).toHaveBeenCalledTimes(1);
    expect(putRemains).toHaveBeenCalledWith(payload);
    expect(wrapper.emitted('unmount-update')).toEqual([[payload]]);
    expect(
      wrapper.getComponent(TableRevisionPagination).props('items')[0].quantity
    ).toBe(12);
    expect(wrapper.find('[data-testid="confirm"]').exists()).toBe(false);
  });

  it('сохраняет подтверждение после ошибки записи и позволяет повторить запрос', async (): Promise<void> => {
    const { wrapper } = await mountRevision();
    putRemains.mockResolvedValueOnce(null);
    const input = wrapper.find('input[value="10"]');
    await input.setValue('12');
    await input.trigger('keyup', { key: 'Enter' });
    await wrapper.get('[data-testid="confirm"] button').trigger('click');
    await flushPromises();

    expect(wrapper.emitted('unmount-update')).toBeUndefined();
    expect(wrapper.find('[data-testid="confirm"]').exists()).toBe(true);
    expect(
      wrapper.getComponent(TableRevisionPagination).props('items')[0].quantity
    ).toBe(10);

    await wrapper.get('[data-testid="confirm"] button').trigger('click');
    await flushPromises();
    expect(putRemains).toHaveBeenCalledTimes(2);
    expect(wrapper.emitted('unmount-update')).toHaveLength(1);
  });

  it('не применяет поздний ответ предыдущего открытия к новой позиции', async (): Promise<void> => {
    const { wrapper } = await mountRevision(false);
    let resolveOldRequest: (value: {
      count: number;
      rows: { id: number; quantity: number }[];
    }) => void;
    fetchRemainsPagination.mockImplementationOnce(
      () =>
        new Promise(resolve => {
          resolveOldRequest = resolve;
        })
    );
    await wrapper.setProps({ open: true });
    await wrapper.setProps({ open: false });
    await wrapper.setProps({ open: true, entityId: 43 });
    await flushPromises();

    resolveOldRequest({ count: 1, rows: [{ id: 99, quantity: 100 }] });
    await flushPromises();
    expect(
      wrapper.getComponent(TableRevisionPagination).props('items')[0].id
    ).toBe(42);
  });

  it('сохраняет запись поиска в URL для существующей страницы по умолчанию', async (): Promise<void> => {
    const { router } = await mountRevision(false);
    const wrapper = mount(TableRevisionPagination, {
      props: {
        items: [],
        totalCount: 0,
        typeObject: RevisionEntityTypes.cbed,
        title: 'СБ',
        searchStringPlaceholder: 'Поиск',
        isTypeChanged: false
      },
      global: { plugins: [router], mocks: { $tt }, stubs }
    });
    wrapper.findComponent({ name: 'YSearch' }).vm.$emit('enter', 'втулка');
    await flushPromises();

    expect(router.currentRoute.value.query).toEqual({ q: 'втулка' });
  });
});
