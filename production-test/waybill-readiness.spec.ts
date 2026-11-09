import { afterEach, describe, expect, it, vi } from 'vitest';
import { enableAutoUnmount, flushPromises, mount } from '@vue/test-utils';
import { ActionEntityTypes } from '@pksep/zod-shared';
import ModalAddWaybill from '@/components/Sclad/Complect/ModalAddWaybill.vue';
import { createMemoryHistory, createRouter } from 'vue-router';
import TableNameCell from '@/UI/Table/TableNameCell.vue';

vi.mock('@/api/assemble', () => ({
  default: (): object => ({
    fetchAssembleWaybill: async (): Promise<object> => ({
      id: 1,
      cbed_id: 10,
      type_izd: ActionEntityTypes.cbed,
      kolvo_shipments: 10,
      kolvo_create: 0,
      collected: 0,
      cbed: {
        id: 10,
        name: 'Родитель',
        designation: 'Р-10',
        listCbed: [{ id: 11, quantity: 1 }],
        listDetal: [{ id: 12, quantity: 1 }]
      },
      cbeds: [{ id: 11, name: 'Дочерняя сборка', quantity: 10, in_kit: 0 }],
      detal: [{ id: 12, name: 'Дочерняя деталь', quantity: 9, in_kit: 0 }],
      material: [],
      materialPok: [],
      documents: [],
      stockOrders: [],
      shipments: [],
      assembleShipments: []
    })
  })
}));

vi.mock('@/extensions/use-shipments-for-Izd', () => ({
  default: (): object => ({ sortedShipmentsAndWorkings: (): void => {} })
}));
vi.mock('@/extensions/use-catalog-entity-permissions', () => ({
  useCatalogEntityPermissions: (): object => ({
    canViewCatalogEntity: (): boolean => true,
    getCatalogEntityViewPermission: (): string => ''
  })
}));
vi.mock('@/stores/permissions', () => ({
  usePermissionsStore: (): object => ({
    can: (): boolean => true,
    canRequirement: (): boolean => true
  })
}));

enableAutoUnmount(afterEach);

describe('Накладная: отрисовка готовности', (): void => {
  it.each([0, 45, 100])(
    'общая ячейка имени отображает %s%% без операций и заказа склада',
    (readness): void => {
      const wrapper = mount(TableNameCell, {
        props: { readness, isShowReadness: true }
      });

      expect(
        wrapper.get('[data-testid$="-ReadinessWrapper-Inner"]').text()
      ).toContain(`${readness}%`);
    }
  );

  it('показывает общий процент, названия и проценты детей', async (): Promise<void> => {
    const errors: unknown[] = [];
    const wrapper = mount(ModalAddWaybill, {
      props: {
        open: false,
        assemblyId: 1,
        typeOpen: 'add',
        dataTestid: 'Waybill'
      },
      global: {
        plugins: [createRouter({ history: createMemoryHistory(), routes: [] })],
        directives: { 'permission-disabled': {}, 'number-colored': {} },
        config: {
          errorHandler: (error): void => {
            errors.push(error);
          }
        },
        renderStubDefaultSlot: true,
        stubs: {
          ModalRight: {
            props: ['open', 'loader'],
            template: '<div v-if="open && !loader"><slot/></div>'
          },
          Accordion: {
            template:
              '<div><slot/><slot name="body"/><slot name="content"/></div>'
          },
          ModalAddWaybill: true,
          ModalCbed: true,
          ModalDetal: true,
          ModalWorker: true,
          ModalRevision: true,
          ModalDescription: true,
          ModalShipmentsToIzed: true,
          ModalShipments: true,
          ModalComing: true,
          ModalOperationPath: true,
          ModalOperationPathMetaloworking: true,
          ModalNeedShipmentsToSclad: true,
          ModalAttachFileComponent: true,
          ModalMaterialInformation: true,
          MediaSlider: true,
          CommentItemView: true,
          TableExcelExportControl: true,
          ActionPopover: true,
          TableImage: true,
          TableZag: true
        }
      }
    });
    await wrapper.setProps({ open: true });
    await flushPromises();
    expect(errors).toEqual([]);
    expect(
      wrapper.get('[data-testid="Waybill-CircleProgress-Wrapper"]').text()
    ).toContain('95%');
    expect(
      wrapper
        .get('[data-testid="ModalAddWaybill-CbedTable-Row11-NameFooter"]')
        .text()
    ).toContain('100%');
    expect(
      wrapper
        .get('[data-testid="ModalAddWaybill-DetailsTable-Row12-NameFooter"]')
        .text()
    ).toContain('90%');
    expect(wrapper.text()).toContain('Дочерняя сборка');
    expect(wrapper.text()).toContain('Дочерняя деталь');

    // Изменение «Свое кол-во» должно обновлять все три индикатора в DOM.
    const ownQuantity = wrapper.findComponent(
      '[data-testid="ModalAddWaybill-WaybillDetails-OwnQuantityInput"]'
    );
    ownQuantity.vm.$emit('update:modelValue', 20);
    await flushPromises();
    expect(
      wrapper.get('[data-testid="Waybill-CircleProgress-Wrapper"]').text()
    ).toContain('48%');
    expect(
      wrapper
        .get('[data-testid="ModalAddWaybill-CbedTable-Row11-NameFooter"]')
        .text()
    ).toContain('50%');
    expect(
      wrapper
        .get('[data-testid="ModalAddWaybill-DetailsTable-Row12-NameFooter"]')
        .text()
    ).toContain('45%');

    ownQuantity.vm.$emit('update:modelValue', 0);
    await flushPromises();
    expect(
      wrapper.get('[data-testid="Waybill-CircleProgress-Wrapper"]').text()
    ).toContain('0%');
    expect(
      wrapper
        .get('[data-testid="ModalAddWaybill-CbedTable-Row11-NameFooter"]')
        .text()
    ).toContain('0%');
    expect(
      wrapper
        .get('[data-testid="ModalAddWaybill-DetailsTable-Row12-NameFooter"]')
        .text()
    ).toContain('0%');
    expect(errors).toEqual([]);
  });
});
