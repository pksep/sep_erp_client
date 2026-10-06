/**
 * Удаляет невыбранные поля только из печатной копии, включая вложенные отметки.
 * Ключи расставляет сама таблица: подписи, порядок и объединённые ячейки не угадываются.
 */
export const filterPrintColumns = (
  printable: HTMLElement,
  selected: ReadonlySet<string>
): void => {
  // Поиск занимает все экранные столбцы и не должен расширять печатную таблицу.
  printable
    .querySelectorAll<HTMLElement>('thead .table__search-tr')
    .forEach(row => row.remove());

  for (const element of printable.querySelectorAll<HTMLElement>(
    '[data-column-select-key]'
  )) {
    const field = element.dataset.columnSelectKey;

    if (field && !selected.has(field)) element.remove();
  }

  for (const group of printable.querySelectorAll<HTMLTableCellElement>(
    'th[data-column-select-group], td[data-column-select-group]'
  )) {
    const fields = (group.dataset.columnSelectGroup ?? '').split(' ');
    const count = fields.filter(field => selected.has(field)).length;

    // Группа сохраняется, даже если её первый столбец исключён, но другие выбраны.
    if (count > 0) group.colSpan = count;
    else group.remove();
  }

  for (const head of printable.querySelectorAll<HTMLTableSectionElement>(
    'thead'
  )) {
    // Пустая вторая строка отметок больше не должна занимать место в заголовке.
    for (const row of Array.from(head.rows)) {
      if (row.cells.length === 0) row.remove();
    }

    Array.from(head.rows).forEach((row, index) => {
      for (const cell of Array.from(row.cells)) {
        cell.rowSpan = Math.min(cell.rowSpan, head.rows.length - index);
      }
    });
  }
};
