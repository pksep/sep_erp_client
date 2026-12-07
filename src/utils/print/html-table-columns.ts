import type {
  HtmlPrintColumns,
  PrintGridCell
} from './interface/html-table-columns';

/** Возвращает только внешние печатаемые таблицы, не таблицы внутри ячеек. */
const getTables = (root: HTMLElement): HTMLTableElement[] => {
  const tables =
    root instanceof HTMLTableElement
      ? [root]
      : Array.from(root.querySelectorAll('table'));

  return tables.filter(
    table =>
      !table.closest('.no-print') &&
      !tables.some(parent => parent !== table && parent.contains(table))
  );
};

/** Определяет физические столбцы до удаления ячеек, учитывая оба объединения. */
const getGrid = (rows: HTMLTableRowElement[]): PrintGridCell[] => {
  const occupied: boolean[][] = [];
  const cells: PrintGridCell[] = [];

  rows.forEach((row, rowIndex) => {
    occupied[rowIndex] ??= [];
    let column = 0;

    Array.from(row.cells).forEach(element => {
      while (occupied[rowIndex][column]) column += 1;

      const end = column + element.colSpan;
      const rowEnd =
        element.rowSpan === 0
          ? rows.length
          : Math.min(rows.length, rowIndex + element.rowSpan);

      cells.push({ element, start: column, end, row: rowIndex });

      for (let index = rowIndex; index < rowEnd; index += 1) {
        occupied[index] ??= [];

        for (let col = column; col < end; col += 1) occupied[index][col] = true;
      }

      column = end;
    });
  });

  return cells;
};

/** Формирует независимый от переводов и одинаковых подписей ключ столбца. */
const columnKey = (table: number, column: number): string =>
  `print-table-${table}-column-${column}`;

/** Связывает однозначные конечные заголовки с физическими столбцами, в том числе с одинаковыми подписями. */
export const getHtmlPrintHeaderFields = (
  root: HTMLElement
): Map<HTMLElement, string> => {
  const fields = new Map<HTMLElement, string>();

  getTables(root).forEach((table, tableIndex) => {
    const grid = getGrid(
      Array.from(table.tHead?.rows ?? []).filter(
        row => !row.matches('.table__search-tr, .no-print')
      )
    );
    const count = Math.max(0, ...grid.map(cell => cell.end));

    for (let column = 0; column < count; column += 1) {
      const leaf = grid
        .filter(cell => cell.start <= column && cell.end > column)
        .at(-1);

      if (leaf && leaf.end - leaf.start === 1)
        fields.set(leaf.element, columnKey(tableIndex, column));
    }
  });

  return fields;
};

/** Связывает выбор из штатного списка Excel с физическими ячейками печатной копии. */
export const getHtmlPrintColumnSelection = (
  root: HTMLElement,
  selected: ReadonlySet<string>
): Set<string> => {
  const physicalSelection = new Set<string>();

  // Ключ приходит из той же конфигурации колонки, что и в Excel, не из её подписи.
  getTables(root).forEach((table, tableIndex) => {
    const grid = getGrid(
      Array.from(table.tHead?.rows ?? []).filter(
        row => !row.matches('.table__search-tr, .no-print')
      )
    );

    grid.forEach(({ element, start, end }) => {
      const field =
        element.dataset.excelColumn || element.dataset.columnSelectKey;

      if (!field || !selected.has(field)) return;

      // Одна колонка Excel может занимать объединённый заголовок экранной таблицы.
      for (let column = start; column < end; column += 1) {
        physicalSelection.add(columnKey(tableIndex, column));
      }
    });
  });

  // Карточка операции содержит те же поля Excel вне таблицы: тип, время, описание.
  root.querySelectorAll<HTMLElement>('[data-print-field]').forEach(element => {
    const field = element.dataset.printField;

    if (field && selected.has(field))
      physicalSelection.add(`print-field-${field}`);
  });

  return physicalSelection;
};

/** Собирает видимые заголовки, не изменяя исходную таблицу или её сортировку. */
export const getHtmlPrintColumns = (root: HTMLElement): HtmlPrintColumns => {
  const definitions: HtmlPrintColumns = {};

  getTables(root).forEach((table, tableIndex) => {
    const rows = Array.from(table.tHead?.rows ?? []).filter(
      row => !row.matches('.table__search-tr, .no-print')
    );
    const grid = getGrid(rows);
    const count = Math.max(0, ...grid.map(cell => cell.end));

    for (let column = 0; column < count; column += 1) {
      const headers = grid.filter(
        cell => cell.start <= column && cell.end > column
      );
      const leaf = headers.at(-1);

      if (!leaf || leaf.element.closest('.no-print')) continue;

      const header = leaf.element.textContent?.replace(/\s+/g, ' ').trim();

      // Пустые служебные столбцы (меню, отметка строки) не являются данными отчёта.
      if (!header) continue;

      const group = headers
        .slice(0, -1)
        .map(cell => cell.element.textContent?.replace(/\s+/g, ' ').trim())
        .filter(Boolean)
        .join(' · ');

      definitions[columnKey(tableIndex, column)] = {
        header,
        width: 20,
        ...(group ? { group } : {})
      };
    }
  });

  return definitions;
};

/** Физически исключает столбцы только из копии, сохраняя группы и итоговые строки. */
export const filterHtmlTableColumns = (
  root: HTMLElement,
  selected: ReadonlySet<string>,
  summariesOnly = false
): void => {
  getTables(root).forEach((table, tableIndex) => {
    const sections = [table.tHead, ...Array.from(table.tBodies), table.tFoot];

    sections.forEach(section => {
      if (!section) return;

      const rows = Array.from(section.rows).filter(
        row =>
          !row.matches('.table__search-tr') &&
          (!summariesOnly || row.hasAttribute('data-print-summary'))
      );
      const grid = getGrid(rows);

      grid.forEach(({ element, start, end }) => {
        let count = 0;

        for (let column = start; column < end; column += 1) {
          if (selected.has(columnKey(tableIndex, column))) count += 1;
        }

        if (count === 0) element.remove();
        else element.colSpan = count;
      });

      section
        .querySelectorAll('.table__search-tr')
        .forEach(row => row.remove());

      if (section === table.tHead) {
        Array.from(section.rows)
          .filter(row => !row.cells.length)
          .forEach(row => row.remove());
        Array.from(section.rows).forEach((row, index) => {
          Array.from(row.cells).forEach(cell => {
            cell.rowSpan = Math.min(
              cell.rowSpan || section.rows.length,
              section.rows.length - index
            );
          });
        });
      }
    });

    // Логическая фильтрация тела сама обрабатывает вложенные отметки и заголовки.
    if (summariesOnly) return;

    let column = 0;

    Array.from(table.children)
      .filter(element => element.tagName === 'COLGROUP')
      .forEach(group => {
        Array.from(group.children).forEach(element => {
          if (!(element instanceof HTMLTableColElement)) return;

          const start = column;
          column += element.span;
          let count = 0;

          for (let index = start; index < column; index += 1) {
            if (selected.has(columnKey(tableIndex, index))) count += 1;
          }

          if (count === 0) element.remove();
          else element.span = count;
        });
      });
  });

  if (summariesOnly) return;

  root.querySelectorAll<HTMLElement>('[data-print-field]').forEach(element => {
    if (!selected.has(`print-field-${element.dataset.printField}`))
      element.remove();
  });
};
