import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { enableAutoUnmount, flushPromises, mount } from '@vue/test-utils';
import { ActionEntityTypes } from '@pksep/zod-shared';
import ModalAddWaybill from '@/components/Sclad/Complect/ModalAddWaybill.vue';
import { createMemoryHistory, createRouter } from 'vue-router';
import TableNameCell from '@/UI/Table/TableNameCell.vue';

const scenario = vi.hoisted(() => ({ collected: 0 }));

beforeEach((): void => {
  scenario.collected = 0;
});

vi.mock('@/api/assemble', () => ({
  default: (): object => ({
    fetchAssembleWaybill: async (): Promise<object> => ({
      id: 1,
      cbed_id: 10,
      type_izd: ActionEntityTypes.cbed,
      kolvo_shipments: 24,
      kolvo_create: 0,
      collected: scenario.collected,
      cbed: {
        id: 10,
        name: 'Родитель',
        designation: 'Р-10',
        listCbed: [{ id: 11, quantity: 1 }],
        listDetal: [{ id: 12, quantity: 1 }]
      },
      cbeds: [
        {
          id: 11,
          designation: 'СБ-11',
          name: 'Дочерняя сборка',
          quantity: 10,
          in_kit: 0
        }
      ],
      detal: [
        {
          id: 12,
          designation: 'Д-12',
          name: 'Дочерняя деталь',
          quantity: 9,
          in_kit: 0
        }
      ],
      material: [],
      materialPok: [],
      documents: [],
      stockOrders: [
        {
          id: 100,
          count_shipments: 28,
          count_create: 4,
          stock_order: { id: 100, number_order: 100, ban: false }
        }
      ],
      shipments: [],
      assembleShipments: []
    })
  })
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

  it.each([0, 12, 24])(
    'показывает уровень комплектации при %s из 24 и сохраняет готовность детей',
    async (collected): Promise<void> => {
      scenario.collected = collected;
      const errors: unknown[] = [];
      const wrapper = mount(ModalAddWaybill, {
        props: {
          open: false,
          assemblyId: 1,
          typeOpen: 'add',
          dataTestid: 'Waybill'
        },
        global: {
          plugins: [
            createRouter({ history: createMemoryHistory(), routes: [] })
          ],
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
      ).toContain(`${Math.round((collected / 24) * 100)}%`);
      expect(
        wrapper
          .get('[data-testid="ModalAddWaybill-CbedTable-Row11-NameFooter"]')
          .text()
      ).toContain(
        `${collected === 24 ? 0 : Math.min(100, Math.round((10 / (24 - collected)) * 100))}%`
      );
      expect(
        wrapper
          .get('[data-testid="ModalAddWaybill-DetailsTable-Row12-NameFooter"]')
          .text()
      ).toContain(
        `${collected === 24 ? 0 : Math.min(100, Math.round((9 / (24 - collected)) * 100))}%`
      );
      expect(wrapper.text()).toContain('Дочерняя сборка');
      expect(wrapper.text()).toContain('Дочерняя деталь');

      // Ошибка рендера имени удаляла весь td: норма занимала колонку наименования.
      for (const [table, id, designation, name, columns] of [
        ['CbedTable', 11, 'СБ-11', 'Дочерняя сборка', 17],
        ['DetailsTable', 12, 'Д-12', 'Дочерняя деталь', 18]
      ] as const) {
        const row = wrapper.get(
          `[data-testid="ModalAddWaybill-${table}-TableRow-${id}"]`
        );
        const cells = row.findAll(':scope > td');

        expect(cells).toHaveLength(columns);
        expect(
          wrapper
            .get(`[data-testid="ModalAddWaybill-${table}-Table"]`)
            .findAll('colgroup > col')
        ).toHaveLength(columns);
        expect(cells[3].text()).toBe(designation);
        expect(cells[4].attributes('data-testid')).toBe(
          `ModalAddWaybill-${table}-Row${id}-NameCell`
        );
        expect(cells[4].text()).toContain(name);
        expect(cells[5].attributes('data-testid')).toBe(
          `ModalAddWaybill-${table}-Row${id}-QuantityPerUnitCell`
        );
        expect(cells[5].text()).toBe('1');
        expect(cells.at(-1)?.attributes('data-testid')).toBe(
          `ModalAddWaybill-${table}-Row${id}-OrderedCell`
        );
      }

      // «Свое кол-во» меняет только покрытие потребности детей.
      const ownQuantity = wrapper.findComponent(
        '[data-testid="ModalAddWaybill-WaybillDetails-OwnQuantityInput"]'
      );
      ownQuantity.vm.$emit('update:modelValue', 20);
      await flushPromises();
      expect(
        wrapper.get('[data-testid="Waybill-CircleProgress-Wrapper"]').text()
      ).toContain(`${Math.round((collected / 24) * 100)}%`);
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
      ).toContain(`${Math.round((collected / 24) * 100)}%`);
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
    }
  );
});
