import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { enableAutoUnmount, flushPromises, mount } from '@vue/test-utils';
import { defineComponent, h, onMounted } from 'vue';
import type { VNode } from 'vue';
import {
  IzdType,
  ProductionPlanSortField,
  tablesEnumConfig
} from '@pksep/zod-shared';
import TableComplect from '@/components/Sclad/Complect/TableComplect.vue';
import useAssembleComplectTable from '@/components/Sclad/Complect/extensions/use-assemble-complect-table';

const api = vi.hoisted(() => ({
  fetchAssemblePlan: vi.fn(),
  fetchCountDisactiveKits: vi.fn(),
  fetchGetAllUsers: vi.fn()
}));

vi.mock('@pksep/zod-shared', async importOriginal => {
  const actual = await importOriginal<typeof import('@pksep/zod-shared')>();

  // Старый кеш Vite не содержит новых экспортов пакета; обе страницы должны открываться.
  return {
    ...actual,
    AssemblyPlanSortField: undefined,
    AssemblyPlanSortRuleSchema: undefined
  };
});

vi.mock('@/api/assemble', () => ({ default: (): object => api }));
vi.mock('@/api/users', () => ({ default: (): object => api }));
vi.mock('@/extensions/filters/use-filter', () => ({
  default: (): object => ({ setQueries: vi.fn() })
}));

enableAutoUnmount(afterEach);

beforeEach((): void => {
  vi.clearAllMocks();
  api.fetchAssemblePlan.mockResolvedValue({ rows: [], count: 0 });
  api.fetchCountDisactiveKits.mockResolvedValue(0);
  api.fetchGetAllUsers.mockResolvedValue([]);
});

describe.each([IzdType.cbed, IzdType.product])(
  'Сортировка комплектации %s',
  type => {
    it('передаёт начальные приоритеты и сохраняет порядок остальных дат после переключения', async (): Promise<void> => {
      const page = defineComponent({
        props: { blocked: Boolean },
        /** Соединяет настоящую таблицу с её обработчиком запросов, как на обеих страницах. */
        setup(props): () => VNode {
          const { state, fetchComplects, unmountChangeSortTh } =
            useAssembleComplectTable(type);
          onMounted(fetchComplects);

          return () =>
            h(TableComplect, {
              items: state.items,
              type,
              dataTestid: 'ComplectSort',
              isLoading: state.loader || props.blocked,
              isPaginating: state.isPaginating,
              onUnmountSort: unmountChangeSortTh
            });
        }
      });
      const wrapper = mount(page, {
        global: {
          // Шапка доступна и для пустого списка; остальные компоненты сортировки настоящие.
          stubs: {
            YTable: {
              template:
                '<table><thead><slot name="head" /></thead><tbody><slot /></tbody></table>'
            }
          },
          directives: { 'permission-disabled': {}, 'number-colored': {} }
        }
      });
      await flushPromises();

      expect(api.fetchAssemblePlan.mock.calls.at(-1)[0]).toMatchObject({
        type,
        page: 0,
        sort: [
          { sortField: tablesEnumConfig.startTime, sortDesc: false },
          {
            sortField: ProductionPlanSortField.calculatedCreateTime,
            sortDesc: false
          },
          {
            sortField: ProductionPlanSortField.calculateNeedsTime,
            sortDesc: false
          }
        ]
      });

      await wrapper
        .get('.table-complect__th_required-time .table-th-sort__icon')
        .trigger('click');
      await flushPromises();
      expect(api.fetchAssemblePlan.mock.calls.at(-1)[0].sort).toEqual([
        { sortField: tablesEnumConfig.startTime, sortDesc: false },
        {
          sortField: ProductionPlanSortField.calculateNeedsTime,
          sortDesc: false
        }
      ]);

      const startIcon = wrapper.get(
        '.table-complect__th_date-urgency .table-th-sort__icon'
      );
      await startIcon.trigger('click');
      await flushPromises();
      expect(api.fetchAssemblePlan.mock.calls.at(-1)[0].sort).toEqual([
        {
          sortField: ProductionPlanSortField.calculateNeedsTime,
          sortDesc: false
        }
      ]);

      await startIcon.trigger('click');
      await flushPromises();
      expect(api.fetchAssemblePlan.mock.calls.at(-1)[0].sort).toEqual([
        {
          sortField: ProductionPlanSortField.calculateNeedsTime,
          sortDesc: false
        },
        { sortField: tablesEnumConfig.startTime, sortDesc: true }
      ]);

      // Во время загрузки стандартная блокировка предотвращает новый запрос.
      await wrapper.setProps({ blocked: true });
      const requestCount = api.fetchAssemblePlan.mock.calls.length;
      await startIcon.trigger('click');
      await flushPromises();
      expect(api.fetchAssemblePlan).toHaveBeenCalledTimes(requestCount);
    });
  }
);
