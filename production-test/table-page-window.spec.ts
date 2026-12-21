import { effectScope, watch } from 'vue';
import { describe, expect, it, vi } from 'vitest';
import { useTablePageWindow } from '@/extensions/use-table-page-window';

describe('Общее окно страниц таблицы', () => {
  it('поддерживает другой размер страницы, строковые ключи и собственные фильтры', async () => {
    const scope = effectScope();
    const source = ['A/1', 'B/2', 'C/3', 'D/4', 'E/5'].map(code => ({ code }));
    const fetchPage = vi.fn(
      async (page: number, filters: { warehouse: string }) => ({
        count: source.length,
        rows: source.slice(page * 2, page * 2 + 2),
        warehouse: filters.warehouse
      })
    );
    const onPageLoaded = vi.fn();
    const table = scope.run(() =>
      useTablePageWindow({
        pageSize: 2,
        maxPages: 2,
        fetchPage,
        rowKey: row => row.code,
        onPageLoaded
      })
    );
    if (!table) throw new Error('Окно страниц не создано');

    const viewport = document.createElement('div');
    Object.defineProperties(viewport, {
      clientHeight: { value: 100 },
      scrollHeight: { get: () => table.state.items.length * 100 }
    });
    let update: Promise<void> | undefined;
    viewport.addEventListener('scroll', event => {
      update = table.handleScroll(event);
    });

    /** Передаёт нативное событие так же, как YTable. */
    const scrollTo = async (scrollTop: number): Promise<void> => {
      viewport.scrollTop = scrollTop;
      viewport.dispatchEvent(new Event('scroll'));
      await update;
    };

    try {
      await table.reload({ warehouse: 'A' });
      expect(await table.getVisitedRows()).toBeUndefined();
      await scrollTo(100);
      await scrollTo(300);

      expect(table.state.items.map(row => row.code)).toEqual([
        'C/3',
        'D/4',
        'E/5'
      ]);
      expect(table.state.rowOffset).toBe(2);
      expect(table.state.totalCount).toBe(5);
      expect(onPageLoaded).toHaveBeenLastCalledWith(
        expect.objectContaining({ warehouse: 'A' }),
        2
      );

      expect(await table.getVisitedRows()).toEqual(source);
      expect(
        fetchPage.mock.calls.map(([page, filters]) => [page, filters.warehouse])
      ).toEqual([
        [0, 'A'],
        [1, 'A'],
        [2, 'A'],
        [0, 'A']
      ]);

      await scrollTo(0);
      expect(table.state.rowOffset).toBe(0);
      expect(table.state.items).toEqual(source.slice(0, 4));
    } finally {
      scope.stop();
    }
  });

  it('удерживает позицию вложенной строки при вытеснении целого документа', async () => {
    const scope = effectScope();
    const viewport = document.createElement('div');
    Object.defineProperties(viewport, {
      clientHeight: { value: 10 },
      scrollHeight: { get: () => viewport.children.length * 20 }
    });
    viewport.getBoundingClientRect = (): DOMRect => new DOMRect(0, 0, 100, 10);

    const table = scope.run(() => {
      const pageWindow = useTablePageWindow({
        pageSize: 1,
        maxPages: 2,
        rowKey: order => order.id,
        fetchPage: async (page: number) => ({
          rows: [{ id: `order-${page}` }],
          count: 3
        })
      });

      // Два DOM-элемента относятся к одному заказу, но имеют разные якоря.
      watch(
        () => pageWindow.state.items,
        items => {
          const rows = items.flatMap(item =>
            ['header', 'item'].map(part => {
              const row = document.createElement('div');
              row.dataset.tablePageRow = item.id;
              row.dataset.tablePageAnchor = part;
              row.getBoundingClientRect = (): DOMRect =>
                new DOMRect(
                  0,
                  Array.from(viewport.children).indexOf(row) * 20 -
                    viewport.scrollTop,
                  100,
                  20
                );

              return row;
            })
          );
          viewport.replaceChildren(...rows);
        }
      );

      return pageWindow;
    });
    if (!table) throw new Error('Окно страниц не создано');

    let update: Promise<void> | undefined;
    viewport.addEventListener('scroll', event => {
      update = table.handleScroll(event);
    });

    try {
      await table.reload(undefined);
      viewport.scrollTop = 30;
      viewport.dispatchEvent(new Event('scroll'));
      await update;

      viewport.scrollTop = 70;
      viewport.dispatchEvent(new Event('scroll'));
      await update;

      expect(table.state.items.map(row => row.id)).toEqual([
        'order-1',
        'order-2'
      ]);
      expect(viewport.scrollTop).toBe(30);
      expect(
        viewport
          .querySelector(
            '[data-table-page-row="order-1"][data-table-page-anchor="item"]'
          )
          ?.getBoundingClientRect().top
      ).toBe(-10);
    } finally {
      scope.stop();
    }
  });
});
