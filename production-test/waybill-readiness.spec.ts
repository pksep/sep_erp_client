import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import {
  enableAutoUnmount,
  flushPromises,
  mount,
  type VueWrapper
} from '@vue/test-utils';
import { ActionEntityTypes } from '@pksep/zod-shared';
import ModalAddWaybill from '@/components/Sclad/Complect/ModalAddWaybill.vue';
import { createMemoryHistory, createRouter } from 'vue-router';
import TableNameCell from '@/UI/Table/TableNameCell.vue';

const scenario = vi.hoisted(() => ({
  collected: 0,
  warehouseDemand: 39,
  detailQuantity: 25,
  reverseDetails: false,
  waitForResponse: undefined as Promise<void> | undefined,
  requests: 0
}));

beforeEach((): void => {
  scenario.collected = 0;
  scenario.warehouseDemand = 39;
  scenario.detailQuantity = 25;
  scenario.reverseDetails = false;
  scenario.waitForResponse = undefined;
  scenario.requests = 0;
});

vi.mock('@/api/assemble', () => ({
  default: (): object => ({
    fetchAssembleWaybill: async (): Promise<object> => {
      scenario.requests++;
      const {
        collected,
        warehouseDemand,
        detailQuantity,
        reverseDetails,
        waitForResponse
      } = scenario;
      const response = {
        id: 95600,
        cbed_id: 1281,
        type_izd: ActionEntityTypes.cbed,
        kolvo_shipments: warehouseDemand + 5,
        kolvo_create: 5,
        collected,
        cbed: {
          id: 1281,
          name: 'Винт со штоком (600) СБ',
          designation: '111.01-19.00СБ',
          listCbed: [
            { id: 1344, quantity: 1 },
            { id: 592, quantity: 1 }
          ],
          listDetal: [
            { id: 4199, quantity: 1 },
            { id: 3965, quantity: 1 }
          ]
        },
        cbeds: [
          {
            id: 1344,
            designation: '-',
            name: 'Комплект покупных деталей Винт со штоком',
            quantity: 49,
            in_kit: 7
          },
          {
            id: 592,
            designation: '111.01-19.01.00СБ',
            name: 'Шток с поршнем (600) СБ',
            quantity: 19,
            in_kit: 7
          }
        ],
        detal: [
          {
            id: 4199,
            designation: '111.01-19.01',
            name: 'Винт (600)',
            quantity: detailQuantity,
            in_kit: 7
          },
          {
            id: 3965,
            designation: '111.05-05.01',
            name: 'Гайка страховочная',
            quantity: 69,
            in_kit: 7
          }
        ],
        material: [],
        materialPok: [],
        documents: [],
        stockOrders: [
          {
            id: 100,
            count_shipments: warehouseDemand + 5,
            count_create: 5,
            stock_order: { id: 100, number_order: 100, ban: false }
          }
        ],
        shipments: [],
        assembleShipments: []
      };

      if (reverseDetails) response.detal.reverse();
      await waitForResponse;

      return response;
    }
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

/** Открывает накладную с реальными таблицами и управляемой загрузкой остатков. */
const mountOpenWaybill = async (): Promise<{
  wrapper: VueWrapper;
  errors: unknown[];
}> => {
  const errors: unknown[] = [];
  const wrapper = mount(ModalAddWaybill, {
    props: {
      open: false,
      assemblyId: 95600,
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
          template:
            '<div v-if="open && !loader" class="waybill-viewport"><slot/><slot name="bottom"/></div>'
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
  return { wrapper, errors };
};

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

  it.each([
    { collected: 0, demand: 39, header: 0 },
    { collected: 7, demand: 39, header: 18 },
    { collected: 39, demand: 39, header: 100 },
    { collected: 0, demand: 10, header: 0 }
  ])(
    'показывает $header процентов при $collected из $demand и сохраняет готовность детей',
    async ({ collected, demand, header }): Promise<void> => {
      scenario.collected = collected;
      scenario.warehouseDemand = demand;
      const { wrapper, errors } = await mountOpenWaybill();
      expect(errors).toEqual([]);

      /** Проверяет реальный текст шапки, включая отсутствие undefined и NaN. */
      const assertHeader = (): void => {
        const percent = wrapper.get(
          '[data-testid="Waybill-CircleProgress-Wrapper"]'
        );

        expect(percent.isVisible()).toBe(true);
        expect(percent.text()).toBe(`${header}%`);
      };

      assertHeader();

      const children = [
        [
          'CbedTable',
          1344,
          '-',
          'Комплект покупных деталей Винт со штоком',
          17
        ],
        ['CbedTable', 592, '111.01-19.01.00СБ', 'Шток с поршнем (600) СБ', 17],
        ['DetailsTable', 4199, '111.01-19.01', 'Винт (600)', 18],
        ['DetailsTable', 3965, '111.05-05.01', 'Гайка страховочная', 18]
      ] as const;

      /** Проверяет отображаемые проценты всех четырёх контрольных компонентов. */
      const assertChildPercentages = (expected: readonly number[]): void => {
        children.forEach(([table, id], index) => {
          const percent = wrapper.get(
            `[data-testid="ModalAddWaybill-${table}-Row${id}-NameFooter-ReadinessWrapper-Inner"]`
          );

          expect(percent.isVisible()).toBe(true);
          expect(percent.text()).toContain(`${expected[index]}%`);
        });
      };

      const initialExpected =
        demand === 10
          ? [100, 100, 100, 100]
          : collected === 0
            ? [100, 31, 46, 100]
            : collected === 7
              ? [100, 38, 56, 100]
              : [0, 0, 0, 0];

      assertChildPercentages(initialExpected);

      // Ошибка рендера имени удаляла весь td: норма занимала колонку наименования.
      for (const [table, id, designation, name, columns] of children) {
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
      for (const [quantity, expected] of [
        [32, [100, 38, 56, 100]],
        [0, [0, 0, 0, 0]],
        [6, [100, 100, 100, 100]],
        [12, [100, 100, 100, 100]]
      ] as const) {
        ownQuantity.vm.$emit('update:modelValue', quantity);
        await flushPromises();

        assertChildPercentages(expected);
        assertHeader();
      }

      // Повторное открытие не теряет проценты дочерних строк.
      await wrapper.setProps({ open: false });
      await flushPromises();
      await wrapper.setProps({ open: true });
      await flushPromises();
      assertChildPercentages(initialExpected);
      assertHeader();
      expect(errors).toEqual([]);
    }
  );

  it.each(['кнопки «Обновить»', 'ревизии', 'сохранения закрытой ревизии'])(
    'применяет новые остатки после %s в тех же строках и положении прокрутки',
    async (trigger): Promise<void> => {
      const { wrapper, errors } = await mountOpenWaybill();
      const quantity = wrapper.getComponent(
        '[data-testid="ModalAddWaybill-WaybillDetails-OwnQuantityInput"]'
      );
      quantity.vm.$emit('update:modelValue', 12);
      await flushPromises();

      const section = wrapper.get('[data-testid="ModalAddWaybill-MiniLoader"]');
      const table = wrapper.get(
        '[data-testid="ModalAddWaybill-DetailsTable-Table"]'
      );
      const row = wrapper.get(
        '[data-testid="ModalAddWaybill-DetailsTable-TableRow-4199"]'
      );
      const stock = row.get(
        '[data-testid="ModalAddWaybill-DetailsTable-Row4199-QuantityCell"]'
      );
      const freeStock = row.get(
        '[data-testid="ModalAddWaybill-DetailsTable-Row4199-FreeQuantityCell"]'
      );
      const refresh = wrapper.get(
        '[data-testid="ModalAddWaybill-ControlButtons-ActualizeButton"]'
      );
      const scrollContainer = table.element.closest('.scroll-wrapper__slot');
      if (!scrollContainer)
        throw new Error('Контейнер прокрутки деталей отсутствует');

      scrollContainer.scrollLeft = 120;
      const viewport = wrapper.get('.waybill-viewport');
      viewport.element.scrollTop = 320;

      const materials = wrapper
        .findAll('.accordion__summary')
        .find(summary => summary.text() === 'Материалы');
      if (!materials) throw new Error('Секция материалов отсутствует');

      await materials.trigger('click');
      expect(
        wrapper
          .find('[data-testid="ModalAddWaybill-MaterialsTable-Table"]')
          .exists()
      ).toBe(false);

      const pending = Promise.withResolvers<void>();
      scenario.waitForResponse = pending.promise;
      scenario.detailQuantity = 11;
      scenario.reverseDetails = true;

      if (trigger === 'кнопки «Обновить»') {
        await refresh.trigger('click');
      } else {
        const revision = wrapper.getComponent({ name: 'ModalRevision' });
        await stock.trigger('click');
        expect(revision.props('open')).toBe(true);
        revision.vm.$emit('unmount-close');
        await flushPromises();
        expect(scenario.requests).toBe(1);

        await stock.trigger('click');
        if (trigger === 'ревизии') {
          revision.vm.$emit('unmount-update');
          await flushPromises();
          expect(scenario.requests).toBe(1);
          revision.vm.$emit('unmount-close');
        } else {
          revision.vm.$emit('unmount-close');
          await flushPromises();
          expect(scenario.requests).toBe(1);
          revision.vm.$emit('unmount-update');
        }
      }

      await flushPromises();
      expect(scenario.requests).toBe(2);
      expect(section.isVisible()).toBe(true);
      expect(stock.text()).toBe('25');
      expect(refresh.attributes()).toHaveProperty('disabled');

      pending.resolve();
      await flushPromises();

      expect(
        wrapper.get(
          '[data-testid="ModalAddWaybill-DetailsTable-TableRow-4199"]'
        ).element
      ).toBe(row.element);
      expect(
        table
          .findAll('[data-testid^="ModalAddWaybill-DetailsTable-TableRow-"]')
          .map(item => item.attributes('data-testid'))
      ).toEqual([
        'ModalAddWaybill-DetailsTable-TableRow-4199',
        'ModalAddWaybill-DetailsTable-TableRow-3965'
      ]);
      expect(wrapper.get('.waybill-viewport').element).toBe(viewport.element);
      expect(viewport.element.scrollTop).toBe(320);
      expect(scrollContainer.scrollLeft).toBe(120);
      expect(
        wrapper
          .find('[data-testid="ModalAddWaybill-MaterialsTable-Table"]')
          .exists()
      ).toBe(false);
      expect(quantity.props('modelValue')).toBe(12);
      expect(stock.text()).toBe('11');
      expect(freeStock.text()).toBe('4');
      expect(refresh.attributes()).not.toHaveProperty('disabled');
      expect(errors).toEqual([]);
    }
  );

  it('сохраняет результат ревизии, если прежнее ручное обновление завершилось позже', async (): Promise<void> => {
    const { wrapper, errors } = await mountOpenWaybill();
    const stock = wrapper.get(
      '[data-testid="ModalAddWaybill-DetailsTable-Row4199-QuantityCell"]'
    );
    const refresh = wrapper.get(
      '[data-testid="ModalAddWaybill-ControlButtons-ActualizeButton"]'
    );
    const earlier = Promise.withResolvers<void>();
    scenario.waitForResponse = earlier.promise;
    scenario.detailQuantity = 15;
    await refresh.trigger('click');

    scenario.waitForResponse = undefined;
    scenario.detailQuantity = 11;
    await stock.trigger('click');
    const revision = wrapper.getComponent({ name: 'ModalRevision' });
    revision.vm.$emit('unmount-update');
    revision.vm.$emit('unmount-close');
    await flushPromises();
    expect(stock.text()).toBe('11');

    earlier.resolve();
    await flushPromises();
    expect(stock.text()).toBe('11');
    expect(scenario.requests).toBe(3);
    expect(errors).toEqual([]);
  });
});
