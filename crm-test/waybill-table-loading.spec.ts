import { afterEach, describe, expect, it, vi } from 'vitest';
import { enableAutoUnmount, flushPromises, mount } from '@vue/test-utils';
import { nextTick } from 'vue';
import {
  EntityTypes,
  ProductionPlanSortField,
  StatusScladWorking,
  WaybilTypeComingEnums
} from '@pksep/zod-shared';
import ModalAddNewWaybill from '@/components/Sclad/ComingToSclad/ModalAddNewWaybill.vue';
import ComingTable from '@/components/Sclad/ComingToSclad/ComingTable.vue';
import ComingSelectedTable from '@/components/Sclad/ComingToSclad/ComingSelectedTable.vue';
import type { IComing } from '@/components/Sclad/ComingToSclad/interfaces/interfaces';
import vNumberColored from '@/utils/directives/v-number-colored';
import useComingAssembleTable from '@/components/Sclad/ComingToSclad/extensions/use-coming-assemble-table';
import useComingMetalloworkingTable from '@/components/Sclad/ComingToSclad/extensions/use-coming-metalloworking-table';

const requests = vi.hoisted(() => ({ metal: vi.fn(), assembly: vi.fn() }));

vi.mock('@/api/assemble', () => ({
  default: () => ({ fetchAssembleComing: requests.assembly })
}));

vi.mock('@/api/metalloworking', () => ({
  default: () => ({ fetchComingPagination: requests.metal })
}));

enableAutoUnmount(afterEach);

afterEach((): void => {
  vi.useRealTimers();
});

describe.each([WaybilTypeComingEnums.metal, WaybilTypeComingEnums.cbed])(
  'индикаторы загрузки прихода: %s',
  type => {
    it.each([0, 1])(
      'не смешивает даты из запоздавшей страницы %s с новой сортировкой',
      async (oldPage): Promise<void> => {
        const request =
          type === WaybilTypeComingEnums.metal
            ? requests.metal
            : requests.assembly;
        request.mockReset();

        const table =
          type === WaybilTypeComingEnums.metal
            ? useComingMetalloworkingTable({ isCanWatch: () => false })
            : useComingAssembleTable({ isCanWach: () => false });
        const load =
          'fetchAssembleComing' in table
            ? table.fetchAssembleComing
            : table.fetchMetaloworkingComing;
        const rows =
          'getAssembles' in table
            ? table.getAssembles
            : table.getMetaloworkings;
        const oldResponse = {
          rows: [
            { id: 1, calculatedCreateTime: null },
            { id: 2, calculatedCreateTime: '2026-11-03T09:00:00Z' }
          ],
          count: 4,
          hasAvailableComing: false
        };
        const sortedResponse = {
          ...oldResponse,
          rows: [
            { id: 3, calculatedCreateTime: '2026-11-01T09:00:00Z' },
            { id: 4, calculatedCreateTime: '2026-11-02T09:00:00Z' }
          ],
          hasAvailableComing: true
        };
        const pending = Promise.withResolvers<typeof oldResponse>();
        request.mockReturnValueOnce(pending.promise);
        table.state.page = oldPage;
        const oldLoad = load();

        table.clearPagination(true);
        table.state.requiredDateSortDesc = false;
        request.mockResolvedValueOnce(sortedResponse);
        await load();
        pending.resolve(oldResponse);
        await oldLoad;

        expect(rows.value.map(row => row.id)).toEqual([3, 4]);
        expect(table.state.hasAvailableComing).toBe(true);

        // Следующая страница дополняет актуальную сортировку, пустые даты идут в конце.
        table.state.page = 1;
        request.mockResolvedValueOnce({
          ...sortedResponse,
          rows: [{ id: 5, calculatedCreateTime: null }]
        });
        await load();
        expect(rows.value.map(row => row.id)).toEqual([3, 4, 5]);
      }
    );

    it('заменяет первую страницу и не восстанавливает строки после закрытия', async (): Promise<void> => {
      const request =
        type === WaybilTypeComingEnums.metal
          ? requests.metal
          : requests.assembly;
      request.mockReset();

      const table =
        type === WaybilTypeComingEnums.metal
          ? useComingMetalloworkingTable({ isCanWatch: () => false })
          : useComingAssembleTable({ isCanWach: () => false });
      const load =
        'fetchAssembleComing' in table
          ? table.fetchAssembleComing
          : table.fetchMetaloworkingComing;
      const rows =
        'getAssembles' in table ? table.getAssembles : table.getMetaloworkings;
      const response = {
        rows: [{ id: 1, calculatedCreateTime: null }],
        count: 2,
        hasAvailableComing: true
      };

      request.mockResolvedValueOnce(response);
      await load();
      request.mockResolvedValueOnce({ ...response, rows: [{ id: 2 }] });
      await load();
      expect(rows.value.map(row => row.id)).toEqual([2]);

      const pending = Promise.withResolvers<typeof response>();
      request.mockReturnValueOnce(pending.promise);
      table.state.page = 1;
      const closingLoad = load();
      table.clearPagination();
      pending.resolve(response);
      await closingLoad;

      expect(rows.value).toEqual([]);
      expect(table.state.hasAvailableComing).toBe(false);
      expect(
        'getMetaloworkingsCount' in table
          ? table.getMetaloworkingsCount.value
          : table.getAssemblesCount.value
      ).toBe(0);
    });

    it('применяет возрастание по умолчанию и после сброса фильтров, сохраняя ручное отключение', async (): Promise<void> => {
      const request =
        type === WaybilTypeComingEnums.metal
          ? requests.metal
          : requests.assembly;
      request.mockReset();
      const table =
        type === WaybilTypeComingEnums.metal
          ? useComingMetalloworkingTable({ isCanWatch: () => false })
          : useComingAssembleTable({ isCanWach: () => false });
      const load =
        'fetchAssembleComing' in table
          ? table.fetchAssembleComing
          : table.fetchMetaloworkingComing;
      const rows =
        'getAssembles' in table ? table.getAssembles : table.getMetaloworkings;
      const response = {
        rows: [
          { id: 2, shipment: { date_shipments: '2026-12-01' } },
          { id: 1, shipment: { date_shipments: '2026-10-01' } }
        ],
        count: 3,
        hasAvailableComing: true
      };

      expect(table.state.requiredDateSortDesc).toBe(false);
      request.mockResolvedValueOnce(response);
      await load();
      expect(rows.value.map(row => row.id)).toEqual([2, 1]);
      expect(request.mock.lastCall?.[0]).toMatchObject({
        page: 0,
        sort: [
          {
            sortField: ProductionPlanSortField.calculatedCreateTime,
            sortDesc: false
          }
        ]
      });

      table.state.page = 1;
      request.mockResolvedValueOnce({
        ...response,
        rows: [{ id: 3, shipment: { date_shipments: '2026-09-01' } }]
      });
      await load();
      expect(rows.value.map(row => row.id)).toEqual([2, 1, 3]);
      expect(request.mock.lastCall?.[0]).toMatchObject({
        page: 1,
        sort: [
          {
            sortField: ProductionPlanSortField.calculatedCreateTime,
            sortDesc: false
          }
        ]
      });

      table.clearPagination();
      table.state.requiredDateSortDesc = undefined;
      request.mockResolvedValueOnce(response);
      await load();
      expect(rows.value.map(row => row.id)).toEqual([1, 2]);
      expect(request.mock.lastCall?.[0]).toMatchObject({ page: 0, sort: [] });

      table.clearPagination();
      table.resetFilter();
      request.mockResolvedValueOnce(response);
      await load();
      expect(table.state.requiredDateSortDesc).toBe(false);
      expect(rows.value.map(row => row.id)).toEqual([2, 1]);
      expect(request.mock.lastCall?.[0]).toMatchObject({
        page: 0,
        sort: [
          {
            sortField: ProductionPlanSortField.calculatedCreateTime,
            sortDesc: false
          }
        ]
      });
    });

    it('оставляет loader для открытия, а поиск, фильтры и скролл загружают только таблицу', async (): Promise<void> => {
      vi.useFakeTimers({ toFake: ['setTimeout'] });

      const response = {
        rows: [
          {
            id: 1,
            entityId: 11,
            kolvo_shipments: 3,
            kolvo_create: 0,
            maxCreateKol: 2,
            type:
              type === WaybilTypeComingEnums.metal
                ? EntityTypes.detal
                : EntityTypes.cbed
          }
        ],
        count: 101,
        hasAvailableComing: true
      };
      const initial = Promise.withResolvers<typeof response>();
      const search = Promise.withResolvers<typeof response>();
      const pagination = Promise.withResolvers<typeof response>();
      const request =
        type === WaybilTypeComingEnums.metal
          ? requests.metal
          : requests.assembly;
      request.mockReset();
      request.mockReturnValueOnce(initial.promise);

      const wrapper = mount(ModalAddNewWaybill, {
        shallow: true,
        attachTo: document.body,
        props: { open: true, type },
        global: {
          stubs: {
            WaybillTemplateModal: {
              name: 'WaybillTemplateModal',
              props: ['loader'],
              template: '<div><slot/><slot name="bottom"/></div>'
            },
            ContrastBlock: { template: '<div><slot/></div>' },
            ComingTable: {
              name: 'ComingTable',
              props: [
                'comings',
                'isLoading',
                'isPaginating',
                'requiredDateSortDesc'
              ],
              emits: [
                'unmount-search',
                'unmount-scroll',
                'unmount-sort',
                'unmount-select'
              ],
              template: `<div class="coming-table">
                <div class="scroll-wrapper__slot" @scroll="$emit('unmount-scroll', $event)"/>
              </div>`
            }
          }
        }
      });
      const modal = wrapper.getComponent({ name: 'WaybillTemplateModal' });
      expect(modal.props('loader')).toBe(true);

      initial.resolve(response);
      await flushPromises();
      expect(modal.props('loader')).toBe(false);

      const table = wrapper.getComponent({ name: 'ComingTable' });
      const tableInstance = table.vm;
      expect(table.props('requiredDateSortDesc')).toBe(false);
      expect(request.mock.calls[0][0]).toMatchObject({
        page: 0,
        sort: [
          {
            sortField: ProductionPlanSortField.calculatedCreateTime,
            sortDesc: false
          }
        ]
      });

      // Добавленная позиция и её количество сохраняются при поиске и сортировке.
      const selectedComing = {
        ...table.props('comings')[0],
        countParish: 1
      };
      table.vm.$emit('unmount-select', [selectedComing]);
      await nextTick();
      wrapper
        .getComponent('[datatestid$="-ContrastBlock-Button-Add"]')
        .vm.$emit('click');
      await nextTick();
      const selectedTable = wrapper.getComponent({
        name: 'ComingSelectedTable'
      });
      expect(selectedTable.props('comings')).toEqual([selectedComing]);

      request.mockReturnValueOnce(search.promise);
      table.vm.$emit('unmount-search', ' новая позиция ');
      await nextTick();
      expect(modal.props('loader')).toBe(false);
      expect(table.props('isLoading')).toBe(true);
      expect(table.props('isPaginating')).toBe(false);
      expect(request.mock.calls[1][0]).toMatchObject({
        page: 0,
        searchString: 'новая позиция'
      });

      search.resolve(response);
      await flushPromises();
      expect(table.props('isLoading')).toBe(false);
      expect(wrapper.getComponent({ name: 'ComingTable' }).vm).toBe(
        tableInstance
      );

      // Настоящий обработчик скролла должен включить только строку догрузки.
      request.mockReturnValueOnce(pagination.promise);
      const scroll = wrapper.get('.scroll-wrapper__slot');
      Object.defineProperty(scroll.element, 'clientHeight', { value: 100 });
      Object.defineProperty(scroll.element, 'scrollHeight', { value: 100 });
      await scroll.trigger('scroll');
      expect(modal.props('loader')).toBe(false);
      expect(table.props('isLoading')).toBe(false);
      expect(table.props('isPaginating')).toBe(true);
      expect(request.mock.calls[2][0]).toMatchObject({ page: 1 });

      pagination.resolve(response);
      await flushPromises();
      vi.advanceTimersByTime(300);
      expect(table.props('isPaginating')).toBe(false);
      expect(modal.props('loader')).toBe(false);

      const availableChip = wrapper.getComponent(
        '[datatestid$="-Available-Available"]'
      );
      const allChip = wrapper.getComponent('[datatestid$="-Available-All"]');
      expect(availableChip.props('variant')).toBe('danger');

      // Выбор красного Chip сохраняет variant во время загрузки доступных позиций.
      const available = Promise.withResolvers<typeof response>();
      request.mockReturnValueOnce(available.promise);
      availableChip.vm.$emit('update:modelValue', 'available');
      await nextTick();
      expect(availableChip.props('variant')).toBe('danger');
      expect(table.props('isLoading')).toBe(true);
      expect(modal.props('loader')).toBe(false);
      expect(request.mock.lastCall?.[0]).toMatchObject({
        page: 0,
        filters: 'available'
      });

      available.resolve(response);
      await flushPromises();
      expect(availableChip.props('variant')).toBe('danger');
      expect(table.props('isLoading')).toBe(false);

      // Возврат ко всем позициям сохраняет variant до завершения запроса.
      const all = Promise.withResolvers<typeof response>();
      request.mockReturnValueOnce(all.promise);
      allChip.vm.$emit('update:modelValue', 'all');
      await nextTick();
      expect(availableChip.props('variant')).toBe('danger');
      expect(table.props('isLoading')).toBe(true);
      expect(modal.props('loader')).toBe(false);
      expect(request.mock.lastCall?.[0]).toMatchObject({
        page: 0,
        filters: 'all'
      });

      all.resolve({ ...response, hasAvailableComing: false });
      await flushPromises();
      expect(availableChip.props('variant')).toBe('default');
      expect(table.props('isLoading')).toBe(false);

      // Смена направления и сброс сортировки обновляют первую страницу в таблице.
      for (const sortDesc of [true, false, undefined]) {
        const sorted = Promise.withResolvers<typeof response>();
        const sort =
          typeof sortDesc === 'boolean'
            ? [
                {
                  sortField: ProductionPlanSortField.calculatedCreateTime,
                  sortDesc
                }
              ]
            : [];
        request.mockReturnValueOnce(sorted.promise);
        table.vm.$emit('unmount-sort', sortDesc);
        await nextTick();
        expect(request.mock.lastCall?.[0]).toMatchObject({ page: 0, sort });
        expect(table.props('requiredDateSortDesc')).toBe(sortDesc);
        expect(table.props('isLoading')).toBe(true);
        expect(modal.props('loader')).toBe(false);

        sorted.resolve(response);
        await flushPromises();
        expect(table.props('isLoading')).toBe(false);
        expect(selectedTable.props('comings')).toEqual([selectedComing]);

        if (sortDesc === true) {
          request.mockResolvedValueOnce(response);
          await scroll.trigger('scroll');
          await flushPromises();
          expect(request.mock.lastCall?.[0]).toMatchObject({ page: 1, sort });
        }
      }

      // Повторное открытие возвращает возрастание после ручного изменения сортировки.
      await wrapper.setProps({ open: false });
      request.mockResolvedValueOnce(response);
      await wrapper.setProps({ open: true });
      await flushPromises();
      expect(table.props('requiredDateSortDesc')).toBe(false);
      expect(request.mock.lastCall?.[0]).toMatchObject({
        page: 0,
        sort: [
          {
            sortField: ProductionPlanSortField.calculatedCreateTime,
            sortDesc: false
          }
        ]
      });
    });

    it('изолирует строки, сортировку и доступность разных окон прихода', async (): Promise<void> => {
      const request =
        type === WaybilTypeComingEnums.metal
          ? requests.metal
          : requests.assembly;
      request.mockReset();

      const first =
        type === WaybilTypeComingEnums.metal
          ? useComingMetalloworkingTable({ isCanWatch: () => false })
          : useComingAssembleTable({ isCanWach: () => false });
      const second =
        type === WaybilTypeComingEnums.metal
          ? useComingMetalloworkingTable({ isCanWatch: () => false })
          : useComingAssembleTable({ isCanWach: () => false });
      const firstLoad =
        'fetchAssembleComing' in first
          ? first.fetchAssembleComing
          : first.fetchMetaloworkingComing;
      const secondLoad =
        'fetchAssembleComing' in second
          ? second.fetchAssembleComing
          : second.fetchMetaloworkingComing;
      const secondRows =
        'getAssembles' in second
          ? second.getAssembles
          : second.getMetaloworkings;
      const response = {
        rows: [{ id: 1 }],
        count: 1,
        hasAvailableComing: false
      };
      const pending = Promise.withResolvers<typeof response>();
      request.mockReturnValueOnce(pending.promise);
      const firstLoading = firstLoad();

      second.state.requiredDateSortDesc = true;
      request.mockResolvedValueOnce({
        rows: [{ id: 2 }],
        count: 1,
        hasAvailableComing: true
      });
      await secondLoad();
      first.clearPagination();
      pending.resolve(response);
      await firstLoading;

      expect(secondRows.value.map(row => row.id)).toEqual([2]);
      expect(second.state.hasAvailableComing).toBe(true);
      expect(second.state.requiredDateSortDesc).toBe(true);
      expect(first.state.requiredDateSortDesc).toBe(false);
    });

    it('показывает требуемую дату, часы просрочки и цвета в обеих таблицах', async (): Promise<void> => {
      const coming: IComing = {
        id: 1,
        entityId: 11,
        type:
          type === WaybilTypeComingEnums.metal
            ? EntityTypes.detal
            : EntityTypes.cbed,
        status: StatusScladWorking.performed,
        ban: false,
        type_izd: 'cbed',
        number_order: '1',
        kolvo_create: 0,
        kolvo_shipments: 3,
        submitted: 0,
        collected: 0,
        precentCreated: 0,
        qunatity: 3,
        sum: 0,
        wokrek_id: 1,
        maxCreateKol: 2,
        isSelected: false,
        countParish: 1,
        discontinued: false,
        attention: false,
        calculatedCreateTime: new Date(2026, 10, 3, 14, 5),
        productionDelay: -90
      };

      for (const component of [ComingTable, ComingSelectedTable]) {
        const wrapper = mount(component, {
          shallow: true,
          props: { type, comings: [coming], hideIds: [], dataTestid: 'plan' },
          global: {
            mocks: { $t: (key: string): string => key },
            directives: {
              'permission-disabled': {},
              'number-colored': vNumberColored
            },
            stubs: {
              YTableRow: { template: '<div><slot/></div>' },
              YTableTd: { template: '<div><slot/></div>' },
              YTable: { template: '<div><slot name="body"/></div>' }
            }
          }
        });
        await nextTick();

        expect(
          wrapper.get('[data-testid="plan-Row1-TdRequiredDate"]').text()
        ).toBe('03.11.2026 14:05');
        const delayCell = wrapper.get(
          '[data-testid="plan-Row1-TdProductionDelay"]'
        );
        expect(delayCell.text()).toBe('-1.50');
        expect(delayCell.classes()).toContain('color_red');

        await wrapper.setProps({
          comings: [{ ...coming, productionDelay: 0 }]
        });
        await nextTick();
        expect(delayCell.text()).toBe('0.00');
        expect(delayCell.classes()).toContain('color_green');

        await wrapper.setProps({
          comings: [
            { ...coming, calculatedCreateTime: null, productionDelay: null }
          ]
        });
        await nextTick();
        expect(
          wrapper.get('[data-testid="plan-Row1-TdRequiredDate"]').text()
        ).toBe('-');
        expect(delayCell.text()).toBe('-');
        expect(delayCell.classes()).not.toContain('color_red');
        expect(delayCell.classes()).not.toContain('color_green');
      }
    });

    it('сохраняет поиск при скелетонах и отличает замену строк от догрузки', async (): Promise<void> => {
      const wrapper = mount(ComingTable, {
        shallow: true,
        props: { type, comings: [], hideIds: [], isLoading: true },
        global: {
          directives: { 'permission-disabled': {}, 'number-colored': {} },
          stubs: {
            YTableRow: { template: '<div><slot/></div>' },
            YHeadTableRow: { template: '<div><slot/></div>' },
            YTableTd: { template: '<div><slot/></div>' },
            YTable: {
              name: 'YTable',
              template:
                '<div><slot name="head"/><slot name="search"/><slot name="body"/></div>'
            }
          }
        }
      });
      const columns = type === WaybilTypeComingEnums.cbed ? 12 : 11;
      const searchInstance = wrapper.getComponent({ name: 'YSearch' }).vm;
      const sortHeader = wrapper.getComponent({ name: 'TableThSort' });
      expect(sortHeader.props('modelValue')).toBeUndefined();
      expect(sortHeader.props('disabled')).toBe(true);

      expect(
        wrapper.findAll('[data-testid^="comingTable-SkeletonRow"]')
      ).toHaveLength(5);
      expect(wrapper.findAll('.coming-table__skeleton')).toHaveLength(
        5 * columns
      );
      wrapper
        .getComponent({ name: 'YTable' })
        .vm.$emit('unmount-scroll', new Event('scroll'));
      expect(wrapper.emitted('unmount-scroll')).toBeUndefined();

      await wrapper.setProps({ isLoading: false, isPaginating: true });
      expect(sortHeader.props('disabled')).toBe(true);
      expect(wrapper.getComponent({ name: 'YSearch' }).vm).toBe(searchInstance);
      expect(
        wrapper.findAll('[data-testid="comingTable-PaginationRow"]')
      ).toHaveLength(1);
      expect(wrapper.findAll('.coming-table__skeleton')).toHaveLength(columns);

      await wrapper.setProps({ isPaginating: false });
      expect(wrapper.findAll('.coming-table__skeleton')).toHaveLength(0);
      expect(sortHeader.props('disabled')).toBe(false);
      sortHeader.vm.$emit('unmount-change', false);
      expect(wrapper.emitted('unmount-sort')).toEqual([[false]]);
    });
  }
);
