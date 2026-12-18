import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import {
  enableAutoUnmount,
  flushPromises,
  mount,
  VueWrapper
} from '@vue/test-utils';
import { createMemoryHistory, createRouter } from 'vue-router';
import { StockOrderType } from '@pksep/zod-shared';
import WorkloadTable from '@/components/ProductionTask/Workload/WorkloadTable.vue';
import type { IWorkloadItem } from '@/components/ProductionTask/Workload/interface';
import { usePermissionsStore } from '@/stores/permissions';
import {
  EMPLOYEES_VIEW_PERMISSION,
  PROJECTS_PERMISSIONS
} from '@/utils/permissions/permission-policies';

const initialDates = Array.from({ length: 14 }, (_, index) =>
  new Date(Date.UTC(2026, 9, 30 + index)).toISOString().slice(0, 10)
);
const nextDates = Array.from({ length: 14 }, (_, index) =>
  new Date(Date.UTC(2026, 10, 13 + index)).toISOString().slice(0, 10)
);
const items: IWorkloadItem[] = [
  {
    executer: { id: 1, label: 'Станок' },
    operations: [
      { typeOperationId: 7, operationName: 'Токарная', isDebt: false }
    ],
    days: [
      {
        workDate: initialDates[0],
        normHours: 60,
        deltaTime: 0,
        startWorkloadMinutes: 480,
        datesToCheck: []
      }
    ]
  }
];

let intersectionCallback: IntersectionObserverCallback;
const observer: IntersectionObserver = {
  root: null,
  rootMargin: '0px',
  thresholds: [0],
  observe: vi.fn(),
  unobserve: vi.fn(),
  disconnect: vi.fn(),
  takeRecords: (): IntersectionObserverEntry[] => []
};

enableAutoUnmount(afterEach);

beforeEach((): void => {
  vi.clearAllMocks();
  vi.spyOn(globalThis, 'IntersectionObserver').mockImplementation(function (
    callback: IntersectionObserverCallback
  ): IntersectionObserver {
    // Сохраняем настоящий контракт callback и вручную задаём видимость в jsdom.
    intersectionCallback = callback;

    return observer;
  });
});

afterEach((): void => {
  vi.restoreAllMocks();
});

/** Монтирует настоящие строки и ячейки внутри прокручиваемого контейнера таблицы. */
const mountTable = (): VueWrapper => {
  // Слот YTable заменяет только оболочку: скелетоны и значения остаются настоящими.
  return mount(WorkloadTable, {
    attachTo: document.body,
    props: { items, dates: initialDates, type: StockOrderType.metall },
    global: {
      plugins: [
        createRouter({
          history: createMemoryHistory(),
          routes: [
            { path: '/', component: { template: '<div />' } },
            {
              path: '/users/:userId/tasks/:taskId',
              name: 'task-by-user',
              component: { template: '<div />' }
            }
          ]
        })
      ],
      directives: { 'permission-disabled': (): void => {} },
      stubs: {
        YTable: {
          template:
            '<div class="scroll-wrapper__slot"><div><slot name="search" /></div><table><thead><slot name="head" /></thead><tbody><slot name="body" /></tbody></table></div>'
        }
      }
    }
  });
};

/** Передаёт наблюдателю событие входа или выхода элемента из видимой области. */
const notifyIntersection = (
  element: Element,
  isIntersecting: boolean
): void => {
  // Геометрию jsdom не рассчитывает, поэтому заполняем полный контракт события.
  const rect = element.getBoundingClientRect();
  intersectionCallback(
    [
      {
        target: element,
        isIntersecting,
        intersectionRatio: isIntersecting ? 1 : 0,
        time: 0,
        boundingClientRect: rect,
        intersectionRect: rect,
        rootBounds: null
      }
    ],
    observer
  );
};

describe('Горизонтальная пагинация таблицы загрузки', () => {
  it('держит DOM строки и положение видимого дня при обновлении таблицы', async (): Promise<void> => {
    const wrapper = mountTable();
    const selector = '[data-testid="WorkloadTable-TableRowOperation-1"]';
    const row = wrapper.get(selector).element;
    const viewport = wrapper.get('.scroll-wrapper__slot')
      .element as HTMLElement;
    const day = wrapper.get(
      `[data-workload-date="${initialDates[0]}"]`
    ).element;
    viewport.scrollLeft = 300;
    vi.spyOn(day, 'getBoundingClientRect')
      .mockReturnValueOnce(new DOMRect(700, 0, 125, 66))
      .mockReturnValueOnce(new DOMRect(700, 0, 125, 66))
      .mockReturnValue(new DOMRect(735, 0, 125, 66));

    await wrapper.setProps({ isRefreshing: true });
    expect(wrapper.get(selector).element).toBe(row);
    expect(viewport.scrollLeft).toBe(300);
    expect(wrapper.text()).not.toContain('Обновляем…');

    await wrapper.setProps({
      items: [
        { ...items[0], executer: { id: 1, label: 'Обновлённый станок' } }
      ],
      dates: [...initialDates],
      isRefreshing: false
    });
    await flushPromises();
    expect(wrapper.get(selector).element).toBe(row);
    expect(wrapper.text()).toContain('Обновлённый станок');
    expect(viewport.scrollLeft).toBe(335);
  });

  it('оставляет значения после сбоя обновления и позволяет повторить запрос', async (): Promise<void> => {
    const wrapper = mountTable();
    await wrapper.setProps({ isRefreshFailed: true });
    expect(
      wrapper.find('[data-testid="WorkloadTable-TableRowOperation-1"]').exists()
    ).toBe(true);

    await wrapper
      .get('[data-testid="WorkloadTable-RetryRefresh"]')
      .trigger('click');
    expect(wrapper.emitted('unmount-refresh')).toHaveLength(1);
  });

  it('убирает элемент подгрузки после последнего дня выбранного периода', async (): Promise<void> => {
    const wrapper = mountTable();
    await flushPromises();
    const sentinel = wrapper.get(
      '[data-testid="WorkloadTable-PaginationSentinel"]'
    ).element;

    expect(
      wrapper.find('[data-testid="WorkloadTable-PaginationPreview-1"]').exists()
    ).toBe(true);
    expect(
      wrapper
        .find('[data-testid="WorkloadTable-PaginationHeadPreview"]')
        .exists()
    ).toBe(true);

    await wrapper.setProps({ hasMoreDates: false });
    expect(
      wrapper.find('[data-testid="WorkloadTable-PaginationSentinel"]').exists()
    ).toBe(false);
    expect(
      wrapper.find('[data-tour-id="WorkloadTable-Pagination"]').exists()
    ).toBe(false);
    expect(
      wrapper.find('[data-testid="WorkloadTable-PaginationPreview-1"]').exists()
    ).toBe(false);
    notifyIntersection(sentinel, true);
    expect(wrapper.emitted('unmount-paginate')).toBeUndefined();
  });

  it('открывает создание по плюсику и сохраняет переход по имени исполнителя', async (): Promise<void> => {
    usePermissionsStore().$patch({
      _available: true,
      _permissionKeys: [
        `${PROJECTS_PERMISSIONS.create.resource}:create`,
        `${EMPLOYEES_VIEW_PERMISSION.resource}:view`
      ]
    });
    const openTab = vi.spyOn(window, 'open').mockReturnValue(null);
    const wrapper = mountTable();
    expect(
      wrapper.find('[data-tour-id="WorkloadTable-CreateTask"]').exists()
    ).toBe(false);

    await wrapper.setProps({ type: StockOrderType.ass });
    const button = wrapper.get('[data-testid="WorkloadTable-ExecuterPlus-1"]');
    expect(button.element.tagName).toBe('BUTTON');
    expect(button.attributes('aria-label')).toBe(
      'Создать задачу для исполнителя'
    );
    await button.trigger('click');
    expect(wrapper.emitted('unmount-create-task')).toHaveLength(1);
    expect(wrapper.emitted('unmount-create-task')?.[0]).toEqual([
      items[0].executer
    ]);
    expect(openTab).not.toHaveBeenCalled();

    await wrapper
      .get('[data-testid="WorkloadTable-TableRowOperation-1-OperationName"]')
      .trigger('click');
    expect(openTab).toHaveBeenCalledWith('/users/1/tasks/null', '_blank');
    expect(wrapper.emitted('unmount-create-task')).toHaveLength(1);
  });

  it('не открывает создание без права на создание задач проектов', async (): Promise<void> => {
    usePermissionsStore().$patch({ _available: true, _permissionKeys: [] });
    const wrapper = mountTable();
    await wrapper.setProps({ type: StockOrderType.ass });
    await wrapper
      .get('[data-testid="WorkloadTable-ExecuterPlus-1"]')
      .trigger('click');

    expect(wrapper.emitted('unmount-create-task')).toBeUndefined();
  });

  it('наблюдает правый край в контейнере таблицы и показывает скелетоны только новых дней', async (): Promise<void> => {
    const wrapper = mountTable();
    await flushPromises();
    const sentinel = wrapper.get(
      '[data-testid="WorkloadTable-PaginationSentinel"]'
    ).element;

    expect(globalThis.IntersectionObserver).toHaveBeenLastCalledWith(
      expect.any(Function),
      { root: wrapper.element, rootMargin: '0px 100px 0px 0px' }
    );
    expect(observer.observe).toHaveBeenCalledWith(sentinel);
    expect(wrapper.findAll('th.workload-table__th_date')).toHaveLength(14);
    const loadedHeadings = wrapper
      .findAll('th.workload-table__th_date')
      .map(heading => heading.text());
    expect(
      wrapper
        .find('[data-testid="WorkloadTable-PaginationHeadPreview"]')
        .exists()
    ).toBe(true);
    // У края уже виден скелетон, даже до callback observer и обновления props.
    expect(
      wrapper.find('[data-testid="WorkloadTable-PaginationPreview-1"]').exists()
    ).toBe(true);
    notifyIntersection(sentinel, false);
    expect(wrapper.emitted('unmount-paginate')).toBeUndefined();
    notifyIntersection(sentinel, true);
    expect(wrapper.emitted('unmount-paginate')).toHaveLength(1);
    expect(
      wrapper.find('[data-testid="WorkloadTable-PaginationPreview-1"]').exists()
    ).toBe(true);

    await wrapper.setProps({ isPaginating: true, pendingDates: nextDates });
    expect(wrapper.findAll('th.workload-table__th_date')).toHaveLength(28);
    expect(
      wrapper.findAll('[data-testid^="WorkloadTable-PendingDate-"]')
    ).toHaveLength(14);
    expect(
      wrapper.findAll('[data-testid^="WorkloadTable-PendingHeadDate-"]')
    ).toHaveLength(14);
    expect(
      wrapper
        .findAll('th.workload-table__th_date')
        .slice(0, 14)
        .map(heading => heading.text())
    ).toEqual(loadedHeadings);
    expect(
      wrapper.find('[data-testid="WorkloadTable-PaginationPreview-1"]').exists()
    ).toBe(false);
    expect(
      wrapper
        .get(
          `[data-testid="WorkloadTable-TableRowExecuter-1-Date-${initialDates[0]}"]`
        )
        .text()
    ).toContain('01:00 / 00:00');
    expect(
      wrapper.find('[data-testid="WorkloadTable-PaginationSentinel"]').exists()
    ).toBe(false);
    notifyIntersection(sentinel, true);
    expect(wrapper.emitted('unmount-paginate')).toHaveLength(1);

    await wrapper.setProps({
      isPaginating: false,
      pendingDates: [],
      dates: [...initialDates, ...nextDates]
    });
    const nextSentinel = wrapper.get(
      '[data-testid="WorkloadTable-PaginationSentinel"]'
    ).element;
    expect(observer.observe).toHaveBeenLastCalledWith(nextSentinel);
    notifyIntersection(nextSentinel, true);
    expect(wrapper.emitted('unmount-paginate')).toHaveLength(2);
    expect(
      wrapper.findAll('[data-testid^="WorkloadTable-PendingDate-"]')
    ).toHaveLength(0);
    expect(
      wrapper.findAll('[data-testid^="WorkloadTable-PendingHeadDate-"]')
    ).toHaveLength(0);
    expect(
      wrapper
        .findAll('th.workload-table__th_date')
        .every(heading => heading.text())
    ).toBe(true);
  });

  it('покрывает скелетонами все 14 дней при начальной загрузке', async (): Promise<void> => {
    const wrapper = mountTable();
    await wrapper.setProps({
      isLoading: true,
      dates: [],
      pendingDates: initialDates
    });

    expect(wrapper.findAll('th.workload-table__th_date')).toHaveLength(14);
    expect(wrapper.findAll('tbody tr')).toHaveLength(5);
    expect(wrapper.findAll('tbody tr')[0].findAll('td')).toHaveLength(18);
    expect(wrapper.findAll('tbody .workload-table__skeleton')).toHaveLength(
      5 * 18
    );
    expect(
      wrapper.findAll('[data-testid^="WorkloadTable-PendingHeadDate-"]')
    ).toHaveLength(14);
    expect(
      wrapper.find('[data-testid="WorkloadTable-PaginationSentinel"]').exists()
    ).toBe(false);
  });

  it('даёт повторить запрос после ошибки и отключает observer при пустом поиске и размонтировании', async (): Promise<void> => {
    const wrapper = mountTable();
    await flushPromises();
    const sentinel = wrapper.get(
      '[data-testid="WorkloadTable-PaginationSentinel"]'
    ).element;
    await wrapper.setProps({ isPaginationError: true });

    expect(
      wrapper.find('[data-testid="WorkloadTable-PaginationPreview-1"]').exists()
    ).toBe(false);
    expect(
      wrapper
        .find('[data-testid="WorkloadTable-PaginationHeadPreview"]')
        .exists()
    ).toBe(false);

    expect(
      wrapper.find('[data-testid="WorkloadTable-PaginationSentinel"]').exists()
    ).toBe(false);
    expect(
      wrapper
        .get(
          `[data-testid="WorkloadTable-TableRowExecuter-1-Date-${initialDates[0]}"]`
        )
        .text()
    ).toContain('01:00 / 00:00');
    notifyIntersection(sentinel, true);
    expect(wrapper.emitted('unmount-paginate')).toBeUndefined();
    await wrapper
      .get('[data-testid="WorkloadTable-RetryPagination"]')
      .trigger('click');
    expect(wrapper.emitted('unmount-paginate')).toHaveLength(1);

    await wrapper.setProps({
      isPaginationError: false,
      searchValue: 'нет совпадений'
    });
    expect(
      wrapper.find('[data-testid="WorkloadTable-PaginationSentinel"]').exists()
    ).toBe(false);
    await wrapper.setProps({ searchValue: '' });
    expect(
      wrapper.find('[data-testid="WorkloadTable-PaginationSentinel"]').exists()
    ).toBe(true);
    const disconnectCount = vi.mocked(observer.disconnect).mock.calls.length;
    wrapper.unmount();

    expect(vi.mocked(observer.disconnect).mock.calls.length).toBeGreaterThan(
      disconnectCount
    );
  });
});
