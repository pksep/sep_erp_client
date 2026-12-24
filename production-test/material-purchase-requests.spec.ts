import { flushPromises, mount } from '@vue/test-utils';
import { defineComponent } from 'vue';
import { expect, it, vi } from 'vitest';
import { createMemoryHistory, createRouter } from 'vue-router';
import * as purchaseApi from '@/api/material-purchase-requests';
import MaterialPurchaseRequests from '@/views/Sclad/MaterialPurchaseRequests/MaterialPurchaseRequests.vue';
import scladRoute from '@/router/routes/sclad/sclad';
import { SCLAD_MENU_GROUPS } from '@/views/Sclad/menu-groups';
import { type WorkBook, utils, writeFile } from 'xlsx';

vi.mock('@/api/material-purchase-requests', () => ({
  listMaterialPurchaseRequests: vi.fn(),
  getMaterialPurchaseRequest: vi.fn(),
  saveMaterialPurchaseRequest: vi.fn(),
  setMaterialPurchaseRequestArchived: vi.fn(),
  compareMaterialPurchaseSuppliers: vi.fn()
}));

vi.mock('@/stores/permissions', () => ({
  usePermissionsStore: () => ({ canRequirement: () => true })
}));

vi.mock('@/stores/auth', () => ({
  useAuthStore: () => ({ getAuth: { id: 17, login: 'Иванов И.И.' } })
}));

vi.mock('xlsx', async importOriginal => ({
  ...(await importOriginal<typeof import('xlsx')>()),
  writeFile: vi.fn()
}));

it('показывает заявки отдельным первым пунктом в заказах склада с единым правом доступа', (): void => {
  const router = createRouter({
    history: createMemoryHistory(),
    routes: [scladRoute]
  });
  const item = SCLAD_MENU_GROUPS.find(group => group.key === 'orders')
    ?.items[0];

  expect(item).toMatchObject({ labelKey: 'sclad.materialPurchaseRequests' });
  const route = router.resolve(item?.to ?? '/');

  expect(route.path).toBe('/sclad/purchase-requests');
  expect(route.meta).toMatchObject({
    title: 'Заявки на закупку',
    permission: { resource: 'warehouse.supplier-orders', action: 'create' }
  });
});

it('сохраняет количества, выгружает поставщиков и формирует заказ по выбранным заявкам', async (): Promise<void> => {
  const firstMaterial = {
    id: 11,
    name: '21.4" Монитор DEXP DF22N1',
    ban: false,
    units_measurement: []
  };
  const secondMaterial = {
    id: 12,
    name: '24" Монитор DEXP DF24N1',
    ban: false,
    units_measurement: []
  };
  const firstRequest = {
    id: 1,
    archived: false,
    name: 'Мониторы',
    materialIds: [11, 12],
    quantities: { 11: 4, 12: 2 },
    createdAt: '2026-12-22T09:00:00Z',
    updatedAt: '2026-12-22T09:00:00Z'
  };
  const secondRequest = {
    ...firstRequest,
    id: 2,
    name: firstMaterial.name,
    materialIds: [11],
    quantities: { 11: 1 }
  };
  vi.mocked(purchaseApi.listMaterialPurchaseRequests)
    .mockResolvedValueOnce([])
    .mockResolvedValueOnce([firstRequest])
    .mockResolvedValue([secondRequest, firstRequest]);
  vi.mocked(purchaseApi.getMaterialPurchaseRequest).mockResolvedValue(
    firstRequest
  );
  vi.mocked(purchaseApi.saveMaterialPurchaseRequest)
    .mockResolvedValueOnce(firstRequest)
    .mockResolvedValueOnce(secondRequest)
    .mockResolvedValueOnce({ ...firstRequest, name: 'Мониторы для склада' });
  vi.mocked(purchaseApi.compareMaterialPurchaseSuppliers).mockImplementation(
    async ids => ({
      materials: [firstMaterial, secondMaterial].filter(item =>
        ids.includes(item.id)
      ),
      suppliers: [
        { materialId: 11, companyId: 1, unitPrice: 22 },
        { materialId: 11, companyId: 2, unitPrice: 29 },
        { materialId: 12, companyId: 1, unitPrice: 45 },
        { materialId: 12, companyId: 2, unitPrice: 47 },
        { materialId: 12, companyId: 3, unitPrice: 44 }
      ]
        .filter(offer => ids.includes(offer.materialId))
        .map(offer => ({
          ...offer,
          companyName: `Поставщик ${offer.companyId}`
        }))
    })
  );
  const catalogStub = defineComponent({
    emits: ['unmount-select'],
    props: {
      switchesType: Array,
      hideEntityTypeSwitch: Boolean,
      showMaterialStock: Boolean
    },
    template:
      "<div><button @click=\"$emit('unmount-select', first)\">Монитор 1</button><button @click=\"$emit('unmount-select', second)\">Монитор 2</button><button @click=\"$emit('unmount-select', { id: 8, name: 'Оборудование' })\">Оборудование</button></div>",
    setup: () => ({ first: firstMaterial, second: secondMaterial })
  });
  const wrapper = mount(MaterialPurchaseRequests, {
    global: {
      directives: { 'permission-disabled': {} },
      stubs: {
        BasePage: {
          template: '<main><slot name="title"/><slot/></main>'
        },
        BaseTitle: { template: '<h2><slot/></h2>' },
        YModal: {
          props: ['open'],
          emits: ['end-animation'],
          watch: {
            open(open: boolean): void {
              if (!open) this.$emit('end-animation');
            }
          },
          template:
            '<section v-if="open" role="dialog"><slot name="title"/><slot/><slot name="bottom"/></section>'
        },
        YCalendar: true,
        YBadges: { props: ['text'], template: '<span>{{ text }}</span>' },
        YSearch: {
          props: ['modelValue'],
          emits: ['update:modelValue', 'enter'],
          template:
            '<input aria-label="Поиск" :value="modelValue" @input="$emit(\'update:modelValue\', $event.target.value)" @keydown.enter="$emit(\'enter\', $event.target.value)">'
        },
        RouterLink: { props: ['to'], template: '<a><slot/></a>' },
        ModalAddProviderOrderSupply: {
          name: 'ModalAddProviderOrderSupply',
          props: ['open', 'purchaseRequestIds', 'switchesType'],
          emits: ['unmount-close', 'unmount-create'],
          template: '<div v-if="open" />'
        },
        RecourcesRepresintation: catalogStub,
        ModalCompany: true,
        ModalMaterialInformation: true,
        YButton: { template: '<button><slot/></button>' },
        YInput: {
          props: ['modelValue'],
          template:
            '<input :value="modelValue" @input="$emit(\'update:modelValue\', $event.target.value)">'
        },
        YInputNumber: {
          props: ['modelValue', 'size'],
          emits: ['update:modelValue'],
          template:
            '<input type="number" :value="modelValue" @input="$emit(\'update:modelValue\', Number($event.target.value))">'
        },
        YCheckbox: {
          props: ['modelValue', 'size'],
          emits: ['update:modelValue'],
          template:
            '<input type="checkbox" :checked="modelValue" @change="$emit(\'update:modelValue\', $event.target.checked)">'
        },
        YTable: {
          template:
            '<div><slot name="search"/><table><thead><slot name="head"/></thead><tbody><slot name="body"/></tbody></table></div>'
        },
        YHeadTableRow: { template: '<tr><slot/></tr>' },
        YTableRow: { template: '<tr><slot/></tr>' },
        YTableTh: { template: '<th><slot/></th>' },
        YTableTd: { template: '<td><slot/></td>' },
        YLoader: true
      }
    }
  });
  const click = async (label: string): Promise<void> => {
    const button = wrapper
      .findAll('button')
      .find(item => item.text() === label);
    expect(button).toBeDefined();
    await button?.trigger('click');
    await flushPromises();
  };

  await flushPromises();
  expect(wrapper.find('[role="dialog"]').exists()).toBe(false);
  const editor = wrapper.getComponent({ name: 'ModalRight' });
  const editorModalId = editor.vm.$.uid;
  expect(editor.props('position')).toBe('right');
  await click('Создать заявку');
  expect(wrapper.get('[role="dialog"]').isVisible()).toBe(true);
  expect(wrapper.getComponent(catalogStub).props('switchesType')).toEqual([
    'material'
  ]);
  expect(wrapper.getComponent(catalogStub).props('hideEntityTypeSwitch')).toBe(
    true
  );
  expect(wrapper.getComponent(catalogStub).props('showMaterialStock')).toBe(
    true
  );
  await click('Оборудование');
  expect(
    wrapper
      .findAll('button')
      .find(item => item.text() === 'Выбрать')
      ?.attributes()
  ).toHaveProperty('disabled');
  await wrapper.get('[role="dialog"] input').setValue('Мониторы');
  await click('Монитор 1');
  await click('Выбрать');
  await click('Монитор 2');
  await click('Выбрать');
  const quantities = wrapper.findAll('[role="dialog"] input[type="number"]');
  await quantities[0].setValue(4);
  await quantities[1].setValue(2);
  expect(wrapper.get('[role="dialog"] thead').text()).toContain(
    'Цена за шт, руб'
  );
  expect(wrapper.get('[role="dialog"] thead').text()).not.toContain('Приход');
  expect(wrapper.get('[role="dialog"] tbody').text()).toContain('Поставщик 3');
  expect(wrapper.get('[role="dialog"]').text()).not.toContain(
    'Создать поставку'
  );
  expect(wrapper.findAll('.purchase-request__best')).toHaveLength(2);
  expect(wrapper.get('[role="dialog"] tbody td').attributes('rowspan')).toBe(
    '2'
  );
  expect(wrapper.findAll('[role="dialog"] tbody tr')).toHaveLength(5);
  const bestPrice = wrapper.get(
    '[data-testid="MaterialPurchaseRequest-BestPrice"]'
  );
  const bestPriceHint =
    '.tooltip-yui-kit__hint[data-testid="MaterialPurchaseRequest-BestPrice"]';
  await bestPrice.trigger('mouseenter');
  expect(document.body.querySelector(bestPriceHint)?.textContent?.trim()).toBe(
    'Самая выгодная цена'
  );
  await bestPrice.trigger('mouseleave');
  expect(document.body.querySelector(bestPriceHint)).toBeNull();
  await click('Скачать Excel');
  const allBook: WorkBook = vi.mocked(writeFile).mock.calls[0][0];
  const allRows = utils.sheet_to_json(allBook.Sheets.Материалы, { header: 1 });
  expect(allRows).toEqual([
    ['Материал', 'Количество', 'Поставщик 1', 'Поставщик 2', 'Поставщик 3'],
    [firstMaterial.name, 4, 'Поставщик 1 — 22 ₽/шт.', 'Поставщик 2 — 29 ₽/шт.'],
    [
      secondMaterial.name,
      2,
      'Поставщик 1 — 45 ₽/шт.',
      'Поставщик 2 — 47 ₽/шт.',
      'Поставщик 3 — 44 ₽/шт.'
    ]
  ]);
  await click('Сохранить');
  expect(purchaseApi.saveMaterialPurchaseRequest).toHaveBeenNthCalledWith(
    1,
    { name: 'Мониторы', materialIds: [11, 12], quantities: { 11: 4, 12: 2 } },
    undefined
  );
  expect(wrapper.find('[role="dialog"]').exists()).toBe(false);
  expect(wrapper.get('.material-purchase-requests__table').text()).toContain(
    'Мониторы'
  );
  const requestTable = wrapper.get('.material-purchase-requests__table');
  expect(requestTable.findAll('th').map(header => header.text())).toEqual([
    '',
    '№ заявки',
    'Наименование',
    'Создатель заявки',
    'Дата создания',
    'Дата изменения'
  ]);
  expect(requestTable.findAll('tbody td')[3].text()).toBe('Иванов И.И.');
  expect(
    wrapper
      .get('.material-purchase-requests__actions')
      .findAll('button')
      .map(button => button.text())
  ).toEqual(['Создать заявку', 'Сформировать заказ поставщика', 'Архив']);
  await click('Создать заявку');
  expect(wrapper.get('[role="dialog"]').isVisible()).toBe(true);
  expect(wrapper.getComponent({ name: 'ModalRight' }).vm.$.uid).toBe(
    editorModalId
  );
  expect(wrapper.get('[role="dialog"] input').element.value).toBe('');
  await click('Монитор 1');
  await click('Выбрать');
  expect(wrapper.get('[role="dialog"] input').element.value).toBe(
    firstMaterial.name
  );
  await click('Сохранить');
  expect(wrapper.find('[role="dialog"]').exists()).toBe(false);
  expect(wrapper.text()).toContain(firstMaterial.name);
  const search = wrapper.get('input[aria-label="Поиск"]');
  const listCalls = vi.mocked(purchaseApi.listMaterialPurchaseRequests).mock
    .calls.length;
  await search.setValue('Мониторы');
  expect(purchaseApi.listMaterialPurchaseRequests).toHaveBeenCalledTimes(
    listCalls
  );
  await search.trigger('keydown.enter');
  await flushPromises();
  expect(purchaseApi.listMaterialPurchaseRequests).toHaveBeenLastCalledWith(
    undefined,
    expect.objectContaining({ q: 'Мониторы' })
  );
  await click('Мониторы');
  expect(wrapper.get('[role="dialog"]').text()).toContain(
    'Создатель заявки: Иванов И.И.'
  );
  expect(wrapper.findComponent(catalogStub).exists()).toBe(false);
  await click('Добавить материалы');
  expect(wrapper.getComponent(catalogStub).props('showMaterialStock')).toBe(
    true
  );
  await click('Свернуть каталог');
  expect(wrapper.findAll('[role="dialog"] tbody tr')).toHaveLength(5);
  await wrapper.get('[role="dialog"] input').setValue('Мониторы для склада');
  await click('Сохранить');
  expect(purchaseApi.saveMaterialPurchaseRequest).toHaveBeenLastCalledWith(
    {
      name: 'Мониторы для склада',
      materialIds: [11, 12],
      quantities: { 11: 4, 12: 2 }
    },
    1
  );

  await wrapper
    .get('[data-testid="MaterialPurchaseRequest-Supplier-Current"]')
    .trigger('click');
  const supplierOption = wrapper
    .findAll('[data-testid^="MaterialPurchaseRequest-Supplier-Options-"]')
    .find(item => item.text().trim() === 'Поставщик 3');
  expect(supplierOption).toBeDefined();
  await supplierOption?.trigger('click');
  await flushPromises();
  expect(wrapper.findAll('[role="dialog"] tbody tr')).toHaveLength(1);
  expect(wrapper.get('[role="dialog"] tbody').text()).toContain(
    secondMaterial.name
  );
  await wrapper.get('[role="dialog"] input[type="number"]').setValue(7);
  await click('Скачать Excel');
  const supplierBook = vi.mocked(writeFile).mock.calls[1][0];
  const supplierRows = utils.sheet_to_json(supplierBook.Sheets.Материалы, {
    header: 1
  });
  expect(supplierRows).toEqual([
    ['Материал', 'Количество', 'Поставщик'],
    [secondMaterial.name, 7, 'Поставщик 3 — 44 ₽/шт.']
  ]);
  expect(supplierBook.Sheets.Материалы.B2.t).toBe('n');

  await wrapper
    .get('[data-testid="MaterialPurchaseRequest-Supplier-Filter-Cross"]')
    .trigger('click');
  await click('Скачать Excel');
  const resetBook = vi.mocked(writeFile).mock.calls[2][0];
  expect(
    utils.sheet_to_json(resetBook.Sheets.Материалы, { header: 1 })
  ).toEqual([
    allRows[0],
    allRows[1],
    [
      secondMaterial.name,
      7,
      'Поставщик 1 — 45 ₽/шт.',
      'Поставщик 2 — 47 ₽/шт.',
      'Поставщик 3 — 44 ₽/шт.'
    ]
  ]);
  await click('Отменить');
  await wrapper.get('input[aria-label="Выбрать заявку №1"]').setValue(true);
  await wrapper.get('input[aria-label="Выбрать заявку №2"]').setValue(true);
  expect(wrapper.find('[role="dialog"]').exists()).toBe(false);
  expect(
    wrapper.get('[data-testid="MaterialPurchaseRequests-CreateOrder"]').text()
  ).toBe('Сформировать заказ поставщика');
  await wrapper
    .get('[data-testid="MaterialPurchaseRequests-CreateOrder"]')
    .trigger('click');
  await flushPromises();
  const delivery = wrapper.getComponent({
    name: 'ModalAddProviderOrderSupply'
  });
  expect(delivery.props()).toMatchObject({
    open: true,
    purchaseRequestIds: [1, 2],
    switchesType: ['material']
  });
  delivery.vm.$emit('unmount-close');
  await flushPromises();
  expect(delivery.props('open')).toBe(false);
  await wrapper
    .get('[data-testid="MaterialPurchaseRequests-CreateOrder"]')
    .trigger('click');
  delivery.vm.$emit('unmount-create', { number_order: '2026-81' });
  delivery.vm.$emit('unmount-close');
  await flushPromises();
  expect(wrapper.get('[role="status"]').text()).toContain('2026-81');

  const archiveButton = wrapper.get<HTMLButtonElement>(
    '[data-testid="MaterialPurchaseRequests-Archive"]'
  );
  expect(archiveButton.text()).toBe('Архив');
  expect(archiveButton.element.disabled).toBe(true);
  await wrapper.get('input[aria-label="Выбрать заявку №1"]').setValue(true);
  await wrapper.get('input[aria-label="Выбрать заявку №2"]').setValue(true);
  expect(archiveButton.text()).toBe('Архив');
  expect(archiveButton.element.disabled).toBe(false);
  vi.mocked(purchaseApi.setMaterialPurchaseRequestArchived)
    .mockResolvedValueOnce({ id: 1, archived: true })
    .mockRejectedValueOnce(new Error('Ошибка сохранения'));
  vi.mocked(purchaseApi.listMaterialPurchaseRequests).mockResolvedValueOnce([
    secondRequest
  ]);
  await archiveButton.trigger('click');
  expect(purchaseApi.setMaterialPurchaseRequestArchived).not.toHaveBeenCalled();
  await wrapper
    .get(
      '[data-testid="MaterialPurchaseRequests-ArchiveConfirm-Content-Buttons-Yes"]'
    )
    .trigger('click');
  await flushPromises();
  expect(
    purchaseApi.setMaterialPurchaseRequestArchived
  ).toHaveBeenNthCalledWith(1, 1, true);
  expect(
    purchaseApi.setMaterialPurchaseRequestArchived
  ).toHaveBeenNthCalledWith(2, 2, true);
  expect(wrapper.get('[role="alert"]').text()).toContain('№2');
  expect(
    wrapper.get<HTMLInputElement>('input[aria-label="Выбрать заявку №2"]')
      .element.checked
  ).toBe(true);
  expect(wrapper.find('[aria-label="Выбрать заявку №1"]').exists()).toBe(false);
  expect(wrapper.find('[role="dialog"]').exists()).toBe(false);

  vi.mocked(purchaseApi.listMaterialPurchaseRequests).mockResolvedValueOnce([
    firstRequest
  ]);
  await wrapper.get('input[aria-label="Выбрать заявку №2"]').setValue(false);
  expect(archiveButton.element.disabled).toBe(true);
  const archiveFilter = wrapper.get(
    '[data-testid="MaterialPurchaseRequests-ArchiveFilter"]'
  );
  await archiveFilter.setValue(true);
  await flushPromises();
  const restoreButton = wrapper.get<HTMLButtonElement>(
    '[data-testid="MaterialPurchaseRequests-Restore"]'
  );
  expect(restoreButton.text()).toBe('Восстановить');
  expect(restoreButton.element.disabled).toBe(true);
  expect(purchaseApi.listMaterialPurchaseRequests).toHaveBeenLastCalledWith(
    undefined,
    expect.objectContaining({ archived: true })
  );
  expect(
    wrapper
      .find('[data-testid="MaterialPurchaseRequests-CreateOrder"]')
      .exists()
  ).toBe(false);
  vi.mocked(purchaseApi.getMaterialPurchaseRequest).mockResolvedValueOnce({
    ...firstRequest,
    archived: true
  });
  await click('Мониторы');
  expect(wrapper.get('[role="dialog"]').text()).toContain('Заявка в архиве');
  expect(wrapper.get('[role="dialog"]').text()).not.toContain('Сохранить');
  await click('Закрыть');

  vi.mocked(
    purchaseApi.setMaterialPurchaseRequestArchived
  ).mockResolvedValueOnce({ id: 1, archived: false });
  vi.mocked(purchaseApi.listMaterialPurchaseRequests).mockResolvedValueOnce([]);
  await wrapper.get('input[aria-label="Выбрать заявку №1"]').setValue(true);
  expect(restoreButton.element.disabled).toBe(false);
  await restoreButton.trigger('click');
  await wrapper
    .get(
      '[data-testid="MaterialPurchaseRequests-ArchiveConfirm-Content-Buttons-Yes"]'
    )
    .trigger('click');
  await flushPromises();
  expect(
    purchaseApi.setMaterialPurchaseRequestArchived
  ).toHaveBeenLastCalledWith(1, false);
  expect(wrapper.find('input[aria-label="Выбрать заявку №1"]').exists()).toBe(
    false
  );
  await archiveFilter.setValue(false);
  await flushPromises();
  expect(purchaseApi.listMaterialPurchaseRequests).toHaveBeenLastCalledWith(
    undefined,
    expect.objectContaining({ archived: false })
  );
});
