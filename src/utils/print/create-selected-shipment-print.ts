/** Находит скрытые и служебные столбцы по ключам текущих заголовков. */
const getExcludedColumnIndices = (
  header: HTMLTableRowElement,
  selectedColumns: ReadonlySet<string>
): number[] =>
  Array.from(header.children).flatMap((cell, index) => {
    const column = cell.getAttribute('data-excel-column');

    return !column || !selectedColumns.has(column) ? [index] : [];
  });

/** Удаляет из итоговой строки невыбранные агрегатные столбцы. */
const filterTotalRow = (
  total: HTMLTableRowElement,
  headerColumnCount: number,
  excludedIndices: number[]
): void => {
  const aggregateCells = Array.from(total.children).slice(1);
  const firstGroupSize = headerColumnCount - aggregateCells.length;
  const selectedFirstGroupCount =
    firstGroupSize -
    excludedIndices.filter(index => index < firstGroupSize).length;
  const firstCell = total.firstElementChild;

  if (firstCell instanceof HTMLTableCellElement) {
    if (selectedFirstGroupCount > 0) {
      firstCell.colSpan = selectedFirstGroupCount;
    } else {
      firstCell.remove();
    }
  }

  aggregateCells.forEach((cell, index) => {
    if (excludedIndices.includes(firstGroupSize + index)) cell.remove();
  });
};

/** Убирает элементы управления и изображения, которые не нужны в отчёте. */
const removeNonPrintableContent = (printable: HTMLElement): void => {
  printable
    .querySelectorAll('button, input, select, textarea, img, svg, .no-print')
    .forEach(element => element.remove());
};

/** Убирает экранные размеры и позиционирование, чтобы таблица помещалась на лист. */
const resetScreenTableStyles = (table: HTMLTableElement): void => {
  table.querySelectorAll<HTMLElement>('*').forEach(element => {
    element.removeAttribute('class');
    element.removeAttribute('style');
    // В текущем окне эти атрибуты включают синюю рамку даже без экранных классов.
    element.removeAttribute('data-column-choice');
    element.removeAttribute('data-column-choice-selected');
  });
};

/** Создаёт облегчённую таблицу только из выбранных печатных столбцов. */
export const createSelectedShipmentPrint = (
  selectedColumns: ReadonlySet<string>,
  source: ParentNode = document
): HTMLElement => {
  const sourceTable = source.querySelector<HTMLTableElement>(
    source === document
      ? '#issue-to-pull #tableshipments table'
      : '#tableshipments table'
  );

  if (!sourceTable)
    throw new Error('Не найдена таблица задач на отгрузку для печати.');

  const table = sourceTable.cloneNode(true);

  if (!(table instanceof HTMLTableElement))
    throw new Error('Не удалось подготовить таблицу к печати.');

  const header = table.querySelector<HTMLTableRowElement>('thead tr');

  if (!header)
    throw new Error('Не найдена строка заголовков таблицы для печати.');

  const headerColumnCount = header.children.length;
  const excludedIndices = getExcludedColumnIndices(header, selectedColumns);
  const total = table.querySelector<HTMLTableRowElement>(
    'tr.table-yui-kit__tr_total'
  );

  Array.from(table.tHead?.rows || [])
    .filter(row => row !== header)
    .forEach(row => row.remove());

  if (total) {
    filterTotalRow(total, headerColumnCount, excludedIndices);
  }

  const rows = Array.from(table.querySelectorAll<HTMLTableRowElement>('tr'));

  for (const row of rows) {
    if (row === total || row.children.length !== headerColumnCount) continue;

    const cells = Array.from(row.children);

    for (const index of excludedIndices) cells[index]?.remove();
  }

  removeNonPrintableContent(table);
  resetScreenTableStyles(table);
  table.removeAttribute('id');
  table.className = 'shipment-print__table';

  const printable = document.createElement('section');
  const title = document.createElement('h1');
  const printedColumnCount = header.children.length;

  printable.className = 'shipment-print';

  if (printedColumnCount >= 16) {
    printable.classList.add('shipment-print--dense');
  } else if (printedColumnCount >= 10) {
    printable.classList.add('shipment-print--compact');
  }

  printable.dataset.columnCount = String(printedColumnCount);
  title.className = 'shipment-print__title';
  title.textContent = 'Склад: Задачи на отгрузку';
  printable.append(title, table);

  return printable;
};
