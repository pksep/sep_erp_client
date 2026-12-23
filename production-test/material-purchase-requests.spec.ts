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
  compareMaterialPurchaseHistory: vi.fn()
}));

vi.mock('@/api/company', () => ({
  default: () => ({
    fetchOneCompany: async (id: number) => ({ id, name: `Поставщик ${id}` })
  })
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

it('сохраняет две заявки и передаёт в Excel и поставку материалы выбранного поставщика', async (): Promise<void> => {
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
    name: 'Мониторы',
    materialIds: [11, 12],
    updatedAt: '2026-12-22T09:00:00Z'
  };
  const secondRequest = {
    ...firstRequest,
    id: 2,
    name: firstMaterial.name,
    materialIds: [11]
  };
  vi.mocked(purchaseApi.listMaterialPurchaseRequests)
    .mockResolvedValueOnce([])
    .mockResolvedValueOnce([firstRequest])
    .mockResolvedValueOnce([secondRequest, firstRequest]);
  vi.mocked(purchaseApi.getMaterialPurchaseRequest).mockResolvedValue(
    firstRequest
  );
  vi.mocked(purchaseApi.saveMaterialPurchaseRequest)
    .mockResolvedValueOnce(firstRequest)
    .mockResolvedValueOnce(secondRequest);
  vi.mocked(purchaseApi.compareMaterialPurchaseHistory).mockImplementation(
    async ids => ({
      materials: [firstMaterial, secondMaterial].filter(item =>
        ids.includes(item.id)
      ),
      history: [
        { materialId: 11, companyId: 1, unitPrice: 22 },
        { materialId: 11, companyId: 2, unitPrice: 29 },
        { materialId: 12, companyId: 1, unitPrice: 45 },
        { materialId: 12, companyId: 2, unitPrice: 47 },
        { materialId: 12, companyId: 3, unitPrice: 44 }
      ]
        .filter(offer => ids.includes(offer.materialId))
        .map(offer => ({
          ...offer,
          companyName: `Поставщик ${offer.companyId}`,
          companyArchived: false,
          unitId: 1,
          unitName: 'шт',
          lastDeliveryDate: '2026-12-01'
        }))
    })
  );
  const catalogStub = defineComponent({
    emits: ['unmount-select'],
    template:
      '<div><button @click="$emit(\'unmount-select\', first)">Монитор 1</button><button @click="$emit(\'unmount-select\', second)">Монитор 2</button></div>',
    setup: () => ({ first: firstMaterial, second: secondMaterial })
  });
  const wrapper = mount(MaterialPurchaseRequests, {
    global: {
      stubs: {
        BasePage: {
          template: '<main><slot name="title"/><slot/></main>'
        },
        RouterLink: { props: ['to'], template: '<a><slot/></a>' },
        ModalAddProviderOrderSupply: {
          name: 'ModalAddProviderOrderSupply',
          props: ['open', 'purchaseSeed', 'switchesType'],
          emits: ['unmount-close', 'unmount-create'],
          template: '<div v-if="open" />'
        },
        RecourcesRepresintation: catalogStub,
        YButton: { template: '<button><slot/></button>' },
        YInput: {
          props: ['modelValue'],
          template:
            '<input :value="modelValue" @input="$emit(\'update:modelValue\', $event.target.value)">'
        },
        YTable: {
          template:
            '<table><thead><slot name="head"/></thead><tbody><slot name="body"/></tbody></table>'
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
  await click('Создать заявку');
  await wrapper.get('input').setValue('Мониторы');
  await click('Монитор 1');
  await click('Добавить в заявку');
  await click('Монитор 2');
  await click('Добавить в заявку');
  await click('Сохранить заявку');
  expect(purchaseApi.saveMaterialPurchaseRequest).toHaveBeenNthCalledWith(
    1,
    { name: 'Мониторы', materialIds: [11, 12] },
    undefined
  );
  expect(wrapper.findAll('.purchase-request__best')).toHaveLength(2);
  await click('Скачать Excel');
  const allBook: WorkBook = vi.mocked(writeFile).mock.calls[0][0];
  const allRows = utils.sheet_to_json(allBook.Sheets.Материалы, { header: 1 });
  expect(allRows).toHaveLength(3);

  await click('К списку заявок');
  await click('Создать заявку');
  await click('Монитор 1');
  await click('Добавить в заявку');
  expect(wrapper.get('input').element.value).toBe(firstMaterial.name);
  await click('Сохранить заявку');
  await click('К списку заявок');
  expect(wrapper.text()).toContain(firstMaterial.name);
  await click('Мониторы');
  expect(wrapper.findAll('tbody tr')).toHaveLength(2);

  await wrapper.get('select').setValue('3');
  expect(wrapper.findAll('tbody tr')).toHaveLength(1);
  expect(wrapper.get('tbody').text()).toContain(secondMaterial.name);
  await click('Скачать Excel');
  const supplierBook = vi.mocked(writeFile).mock.calls[1][0];
  const supplierRows = utils.sheet_to_json(supplierBook.Sheets.Материалы, {
    header: 1
  });
  expect(supplierRows).toHaveLength(2);
  expect(supplierRows[1]).toEqual([
    secondMaterial.name,
    44,
    'шт',
    '2026-12-01'
  ]);
  await click('Создать поставку');
  const delivery = wrapper.getComponent({
    name: 'ModalAddProviderOrderSupply'
  });
  expect(delivery.props()).toMatchObject({
    open: true,
    purchaseSeed: {
      requestId: 1,
      materials: [secondMaterial],
      company: { id: 3, name: 'Поставщик 3' }
    }
  });
  delivery.vm.$emit('unmount-close');
  await flushPromises();
  expect(delivery.props('open')).toBe(false);
  expect(wrapper.get('tbody').text()).toContain(secondMaterial.name);
  await click('Создать поставку');
  delivery.vm.$emit('unmount-create', { number_order: '2026-81' });
  delivery.vm.$emit('unmount-close');
  await flushPromises();
  expect(wrapper.get('[role="status"]').text()).toContain('2026-81');
});
