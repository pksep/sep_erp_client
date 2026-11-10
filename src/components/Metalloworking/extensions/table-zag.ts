import type { DetalWorkpieceCharacteristics } from '@pksep/zod-shared';
import type { ITableZagRow } from '../interfaces/interfaces';

const characteristicDefinitions: readonly Omit<ITableZagRow, 'value'>[] = [
  { key: 'length', label: 'Д', unit: 'мм' },
  { key: 'width', label: 'Ш', unit: 'мм' },
  { key: 'height', label: 'В', unit: 'мм' },
  { key: 'wallThickness', label: 'ТС', unit: 'мм' },
  { key: 'outsideDiameter', label: 'НД', unit: 'мм' },
  { key: 'thickness', label: 'Т', unit: 'мм' },
  { key: 'areaCrossSectional', label: 'ПС', unit: 'м.кв' }
];

/** Возвращает заполненные строки заготовки в прежнем порядке TableZag. */
export const getTableZagRows = (
  characteristics: Partial<DetalWorkpieceCharacteristics> | null | undefined
): ITableZagRow[] => {
  // Экран и печать используют одинаковые обозначения, единицы и отбор значений.
  return characteristicDefinitions.flatMap(definition => {
    const value = characteristics?.[definition.key];

    return value ? [{ ...definition, value: String(value) }] : [];
  });
};

/** Создаёт полную мини-таблицу заготовки без экранного ограничения высоты. */
export const createTableZagPrintTable = (
  characteristics: Partial<DetalWorkpieceCharacteristics> | null | undefined
): HTMLTableElement | Text => {
  const rows = getTableZagRows(characteristics);

  // Для отсутствующих параметров не выводим пустую таблицу или строку объекта.
  if (!rows.length) return document.createTextNode('-');

  const table = document.createElement('table');
  const body = table.createTBody();

  table.style.cssText =
    'border-collapse: collapse; margin: 4px auto; break-inside: avoid;';

  rows.forEach(item => {
    const row = body.insertRow();
    const label = document.createElement('th');
    const value = document.createElement('td');

    // Текстовые узлы безопасно выводят значения, не интерпретируя их как HTML.
    label.scope = 'row';
    label.textContent = item.label;
    value.textContent = `${item.value} ${item.unit}`;
    label.style.cssText = value.style.cssText =
      'border: 1px solid lightgray; padding: 2px 4px; white-space: nowrap;';
    row.append(label, value);
  });

  return table;
};
