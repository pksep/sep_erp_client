/** Читает выбор в порядке таблицы; null оставляет прежние значения по умолчанию. */
export function readColumnSelection<T extends string | number>(
  key: string,
  available: readonly T[]
): Set<T> | null {
  if (typeof window === 'undefined') return null;

  try {
    const raw = window.localStorage.getItem(key);

    if (raw === null) return null;

    const parsed: unknown = JSON.parse(raw);

    if (!Array.isArray(parsed)) return null;

    const stored = new Set(parsed);
    const selected = available.filter(field => stored.has(field));

    // Устаревший набор не заменяет исходный выбор, пустой набор сохраняется явно.
    if (parsed.length > 0 && selected.length === 0) return null;

    return new Set(selected);
  } catch {
    // Настройки браузера не должны блокировать печать и экспорт.
    return null;
  }
}

/** Запоминает только ключи выбранных столбцов, без данных строк и запуска печати. */
export function writeColumnSelection<T extends string | number>(
  key: string,
  selected: ReadonlySet<T>,
  available: readonly T[]
): void {
  if (typeof window === 'undefined') return;

  try {
    window.localStorage.setItem(
      key,
      JSON.stringify(available.filter(field => selected.has(field)))
    );
  } catch {
    // При недоступном хранилище текущий выбор остаётся рабочим.
  }
}
