import { enableAutoUnmount, flushPromises, mount } from '@vue/test-utils';
import { defineComponent, h } from 'vue';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { ModelMarks } from '@pksep/zod-shared';
import type { IMarkResultsPage } from '@/api/interface/marks.interface';
import useResultWorkTable from '@/components/ResultWork/extensions/use-result-work-table';

const { fetchPage } = vi.hoisted(() => ({ fetchPage: vi.fn() }));

vi.mock('@/api/marks', () => ({
  default: () => ({ fetchResultWorkMarks: fetchPage })
}));
vi.mock('@/api/users', () => ({
  default: () => ({ fetchGetUserById: vi.fn() })
}));
vi.mock('@/extensions/filters/use-filter', () => ({
  default: () => ({ setQueries: vi.fn() })
}));
vi.mock('@/stores/operation', () => ({
  useOperationStore: () => ({ getAllTypeOperations: vi.fn() })
}));

const ROW_HEIGHT = 40;
const VIEWPORT_HEIGHT = 400;

/** Возвращает страницу детерминированных результатов. */
const makePage = (page: number, base = 0): IMarkResultsPage => ({
  count: 900,
  resultTime: page === 0 ? 7200 : 0,
  rows: Array.from(
    { length: 50 },
    (_, index) =>
      ({
        id: base + page * 50 + index + 1
      }) as ModelMarks
  )
});

/** Имитирует геометрию строк внутри scroll-контейнера, которую jsdom сам не вычисляет. */
const rowBounds = (top: number, height: number): DOMRect =>
  DOMRect.fromRect({ x: 0, y: top, width: 800, height });

/** Подключает composable к DOM и передаёт ему обычные события прокрутки. */
const mountTable = async () => {
  let table: ReturnType<typeof useResultWorkTable> | undefined;
  const wrapper = mount(
    defineComponent({
      setup() {
        const state = useResultWorkTable();
        table = state;

        return () =>
          h(
            'div',
            { onScroll: state.callPagination },
            state.state.items.map(row =>
              h('div', {
                key: row.id,
                'data-table-page-row': row.id
              })
            )
          );
      }
    })
  );
  if (!table) throw new Error('Composable не подключён');

  const resultWork = table;
  const viewport = wrapper.element as HTMLElement;
  Object.defineProperties(viewport, {
    clientHeight: { value: VIEWPORT_HEIGHT },
    scrollHeight: { get: () => resultWork.state.items.length * ROW_HEIGHT }
  });
  viewport.getBoundingClientRect = () => rowBounds(0, VIEWPORT_HEIGHT);
  const originalBounds = HTMLElement.prototype.getBoundingClientRect;

  vi.spyOn(HTMLElement.prototype, 'getBoundingClientRect').mockImplementation(
    function (this: HTMLElement): DOMRect {
      if (this.parentElement === viewport && this.dataset.tablePageRow) {
        const index = Array.from(viewport.children).indexOf(this);

        return rowBounds(index * ROW_HEIGHT - viewport.scrollTop, ROW_HEIGHT);
      }

      return originalBounds.call(this);
    }
  );

  /** Перемещает viewport и ожидает обработки ответа. */
  const scroll = async (direction: 'up' | 'down'): Promise<void> => {
    viewport.scrollTop =
      direction === 'up' ? 0 : viewport.scrollHeight - VIEWPORT_HEIGHT;
    await wrapper.trigger('scroll');
    await flushPromises();
  };

  await resultWork.reloadMarks();
  await flushPromises();

  return { resultWork, viewport, scroll };
};

enableAutoUnmount(afterEach);

beforeEach(() => {
  fetchPage.mockReset();
  fetchPage.mockImplementation(async ({ page }) => makePage(page));
});

afterEach(() => vi.restoreAllMocks());

describe('Окно результатов работ', () => {
  it('держит до 200 из 900 строк, восстанавливает страницы сверху и сохраняет положение строки', async () => {
    const { resultWork, viewport, scroll } = await mountTable();

    for (let page = 1; page <= 17; page++) {
      await scroll('down');
      expect(viewport.children.length).toBeLessThanOrEqual(200);
    }

    expect(resultWork.state.rowOffset).toBe(700);
    expect(resultWork.state.items.at(-1)?.id).toBe(900);
    expect(resultWork.state.resultTime).toBe(7200);

    await scroll('up');

    expect(fetchPage.mock.lastCall?.[0].page).toBe(13);
    expect(resultWork.state.rowOffset).toBe(650);
    expect(resultWork.state.items[0].id).toBe(651);
    expect(viewport.scrollTop).toBe(50 * ROW_HEIGHT);
    expect(
      viewport
        .querySelector('[data-table-page-row="701"]')
        ?.getBoundingClientRect().top
    ).toBe(0);

    // Печать получает первые и вытесненные страницы, а отображаемое окно остаётся на месте.
    const printRows = await resultWork.getPrintItems();
    expect(printRows?.map(row => row.id)).toEqual(
      Array.from({ length: 900 }, (_, index) => index + 1)
    );
    expect(viewport.children.length).toBe(200);
    expect(resultWork.state.rowOffset).toBe(650);
    expect(viewport.scrollTop).toBe(50 * ROW_HEIGHT);

    for (let page = 12; page >= 0; page--) {
      await scroll('up');
      expect(resultWork.state.rowOffset).toBe(page * 50);
      expect(viewport.children.length).toBe(200);
    }

    expect(resultWork.state.items[0].id).toBe(1);
    expect(resultWork.state.resultTime).toBe(7200);
  });

  it('не пропускает страницу после ошибки и повторяет тот же запрос', async () => {
    const { resultWork, scroll } = await mountTable();
    fetchPage.mockRejectedValueOnce(new Error('Сеть недоступна'));

    await scroll('down');

    expect(resultWork.state.isErrorFetch).toBe(true);
    expect(resultWork.state.items.at(-1)?.id).toBe(50);
    await resultWork.retryMarks();

    expect(fetchPage.mock.calls.map(([payload]) => payload.page)).toEqual([
      0, 1, 1
    ]);
    expect(resultWork.state.items.at(-1)?.id).toBe(100);
    expect(resultWork.state.isErrorFetch).toBe(false);
  });

  it('применяет новые фильтры, пока загружается старая страница', async () => {
    const { resultWork, viewport, scroll } = await mountTable();
    let finishOldPage: ((page: IMarkResultsPage) => void) | undefined;
    fetchPage.mockImplementationOnce(
      () =>
        new Promise(resolve => {
          finishOldPage = resolve;
        })
    );

    await scroll('down');
    fetchPage.mockResolvedValueOnce(makePage(0, 1000));
    resultWork.handleSearch('Новая выборка');
    await flushPromises();
    finishOldPage?.(makePage(1));
    await flushPromises();

    expect(fetchPage.mock.lastCall?.[0]).toMatchObject({
      page: 0,
      searchString: 'Новая выборка'
    });
    expect(resultWork.state.items[0].id).toBe(1001);
    expect(resultWork.state.items.length).toBe(50);
    expect(viewport.scrollTop).toBe(0);
    expect(resultWork.state.loadingDirection).toBeUndefined();
  });
});
