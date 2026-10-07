import type { JsonPrintTableConfiguration } from './interface';

/** Создаёт прежнюю текстовую таблицу JSON-печати без скрытого окна PrintJS. */
export const createJsonPrintTable = (
  configuration: JsonPrintTableConfiguration
): HTMLTableElement => {
  const table = document.createElement('table');
  const header = table.createTHead().insertRow();
  const body = table.createTBody();

  table.style.cssText = 'border-collapse: collapse; width: 100%;';

  configuration.columns.forEach(column => {
    const cell = document.createElement('th');

    cell.textContent = column.displayName;
    cell.style.cssText =
      'font-weight: bold; padding: 5px; border: 1px solid #dddddd;';
    header.append(cell);
  });

  configuration.rows.forEach(item => {
    const row = body.insertRow();

    configuration.columns.forEach(column => {
      const cell = row.insertCell();

      // В МО используются готовые плоские поля; значения не пересчитываются.
      cell.textContent = String(Reflect.get(item, column.field));
      cell.style.cssText = 'border: 1px solid lightgray;';
    });
  });

  return table;
};
