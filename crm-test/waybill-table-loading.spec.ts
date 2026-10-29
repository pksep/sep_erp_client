import { afterEach, describe, expect, it, vi } from 'vitest';
import { enableAutoUnmount, flushPromises, mount } from '@vue/test-utils';
import { nextTick } from 'vue';
import { EntityTypes, WaybilTypeComingEnums } from '@pksep/zod-shared';
import ModalAddNewWaybill from '@/components/Sclad/ComingToSclad/ModalAddNewWaybill.vue';
import ComingTable from '@/components/Sclad/ComingToSclad/ComingTable.vue';

const requests = vi.hoisted(() => ({ metal: vi.fn(), assembly: vi.fn() }));

vi.mock('@/api/assemble', () => ({
  default: () => ({ fetchAssembleComing: requests.assembly })
}));

vi.mock('@/api/metalloworking', () => ({
  default: () => ({ fetchComingPagination: requests.metal })
}));

enableAutoUnmount(afterEach);

describe.each([WaybilTypeComingEnums.metal, WaybilTypeComingEnums.cbed])(
  'индикаторы загрузки прихода: %s',
  type => {
    it('оставляет loader для открытия, а поиск, фильтры и скролл загружают только таблицу', async (): Promise<void> => {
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
              props: ['isLoading', 'isPaginating'],
              emits: ['unmount-search', 'unmount-scroll'],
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
    });

    it('сохраняет поиск при скелетонах и отличает замену строк от догрузки', async (): Promise<void> => {
      const wrapper = mount(ComingTable, {
        shallow: true,
        props: { type, comings: [], hideIds: [], isLoading: true },
        global: {
          directives: { 'permission-disabled': {}, 'number-colored': {} },
          stubs: {
            YTableRow: { template: '<div><slot/></div>' },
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
      expect(wrapper.getComponent({ name: 'YSearch' }).vm).toBe(searchInstance);
      expect(
        wrapper.findAll('[data-testid="comingTable-PaginationRow"]')
      ).toHaveLength(1);
      expect(wrapper.findAll('.coming-table__skeleton')).toHaveLength(columns);

      await wrapper.setProps({ isPaginating: false });
      expect(wrapper.findAll('.coming-table__skeleton')).toHaveLength(0);
    });
  }
);
