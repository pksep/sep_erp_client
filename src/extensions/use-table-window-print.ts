import { nextTick, ref, shallowRef } from 'vue';
import type { ITableWindowPrint } from './interface/table-window-print';

/** Подставляет полное тело просмотренной таблицы в отдельную копию страницы для печати. */
export const useTableWindowPrint = <TRow>(
  pageId: string,
  tableSelector: string,
  getVisitedRows: () => Promise<TRow[] | undefined | null>,
  preserveSummary = false
): ITableWindowPrint<TRow> => {
  const printRows = shallowRef<TRow[] | null>(null);
  const printTable = ref<HTMLElement | null>(null);
  const isPreparingPrint = ref(false);

  /** Перечитывает вытесненные страницы только при явном запросе печати. */
  const preparePrint = async (): Promise<HTMLElement | string | null> => {
    isPreparingPrint.value = true;

    try {
      const rows = await getVisitedRows();
      if (rows === null) return null;
      if (rows === undefined) return pageId;

      printRows.value = rows;
      await nextTick();

      const copy = document.getElementById(pageId)?.cloneNode(true);
      const selector = `${tableSelector} tbody`;
      const body = printTable.value?.querySelector(selector);
      const visibleBody =
        copy instanceof HTMLElement && copy.querySelector(selector);
      if (!body || !visibleBody || !(copy instanceof HTMLElement))
        throw new Error('Не найдена таблица для печати.');

      if (preserveSummary) {
        // Итоги вычисляет сервер. В распечатке заменяются только строки заказов.
        const displayed = visibleBody.querySelectorAll('[data-table-page-row]');
        const visited = body.querySelectorAll('[data-table-page-row]');
        if (!displayed.length || !visited.length)
          throw new Error('Не найдены строки таблицы для печати.');

        displayed[0].before(...Array.from(visited, row => row.cloneNode(true)));
        displayed.forEach(row => row.remove());
      } else {
        visibleBody.replaceWith(body.cloneNode(true));
      }

      return copy;
    } finally {
      printRows.value = null;
      isPreparingPrint.value = false;
    }
  };

  return { printRows, printTable, isPreparingPrint, preparePrint };
};
