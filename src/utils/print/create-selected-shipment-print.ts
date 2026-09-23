/** Copies the same computed styles that print-js uses for the existing HTML print. */
const cloneStyledNode = (node: Node): Node => {
  const clone = node.cloneNode(false);

  for (const child of node.childNodes) {
    if (child instanceof Element && child.id === 'action-buttons') continue;

    clone.appendChild(cloneStyledNode(child));
  }

  if (node instanceof Element && clone instanceof Element) {
    const computed = window.getComputedStyle(node);
    let style = '';

    for (const property of computed) {
      const value = computed.getPropertyValue(property);

      if (value) style += `${property}:${value};`;
    }

    clone.setAttribute(
      'style',
      `${style}max-width:800px !important;font-size:10pt !important;`
    );
  }

  if (node instanceof HTMLSelectElement && clone instanceof HTMLSelectElement)
    clone.value = node.value;

  if (node instanceof HTMLCanvasElement && clone instanceof HTMLCanvasElement)
    clone.getContext('2d')?.drawImage(node, 0, 0);

  return clone;
};

/** Keeps the original table markup and styling while excluding unselected columns. */
export const createSelectedShipmentPrint = (
  selectedColumns: ReadonlySet<string>
): HTMLElement => {
  const source = document.getElementById('issue-to-pull');

  if (!source) throw new Error('Не найден блок задач на отгрузку для печати.');

  const printable = cloneStyledNode(source);

  if (!(printable instanceof HTMLElement))
    throw new Error('Не удалось подготовить таблицу к печати.');

  const table = printable.querySelector<HTMLTableElement>('#tableshipments');
  const header = table?.querySelector<HTMLTableRowElement>('thead tr');

  if (!table || !header)
    throw new Error('Не найдена таблица задач на отгрузку для печати.');

  const headers = Array.from(header.children);
  const excludedIndices = headers.flatMap((cell, index) => {
    const column = cell.getAttribute('data-excel-column');

    return column && !selectedColumns.has(column) ? [index] : [];
  });
  const total = table.querySelector<HTMLTableRowElement>(
    'tr.table-yui-kit__tr_total'
  );

  if (total) {
    const aggregateCount = total.children.length - 1;
    const firstGroupSize = headers.length - aggregateCount;
    const firstCell = total.firstElementChild;
    const aggregateCells = Array.from(total.children).slice(1);

    if (firstCell instanceof HTMLTableCellElement) {
      firstCell.colSpan =
        firstGroupSize -
        excludedIndices.filter(index => index < firstGroupSize).length;
    }

    aggregateCells.forEach((cell, index) => {
      if (excludedIndices.includes(firstGroupSize + index)) cell.remove();
    });
  }

  const rows = Array.from(table.querySelectorAll<HTMLTableRowElement>('tr'));

  for (const row of rows) {
    if (row === total || row.children.length !== headers.length) continue;

    const cells = Array.from(row.children);

    for (const index of excludedIndices) cells[index]?.remove();
  }

  return printable;
};
