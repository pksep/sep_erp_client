/**
 * Объединяет страницы производственных заданий без повторов технического id.
 * @param currentRows - уже отображаемые строки таблицы
 * @param incomingRows - строки завершившегося запроса
 * @param shouldAppend - нужно ли добавить страницу к текущему списку
 * @returns строки в исходном порядке с последней версией каждого id
 */
const mergeProductionTaskRows = <T extends { id: number }>(
  currentRows: T[],
  incomingRows: T[],
  shouldAppend: boolean
): T[] => {
  // Первая страница полностью заменяет прежний результат поиска.
  const sourceRows = shouldAppend
    ? currentRows.concat(incomingRows)
    : incomingRows;
  const uniqueRows = new Map<number, T>();

  for (const row of sourceRows) {
    // Повторная строка обновляет данные, но сохраняет позицию первого появления.
    uniqueRows.set(row.id, row);
  }

  return Array.from(uniqueRows.values());
};

export default mergeProductionTaskRows;
