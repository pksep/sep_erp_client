import type { ICalendarOption } from '@/views/Calendar/interfaces/calendar';

/**
 * Помечает выбранных сотрудников штатным флагом SEP/YUI для отображения
 * зелёного индикатора в выпадающем списке.
 * @param options - Полный список сотрудников фильтра.
 * @param selectedKeys - Идентификаторы выбранных сотрудников.
 * @returns Новый список опций с актуальным признаком `used`.
 */
export function withSelectedCalendarUsers(
  options: ICalendarOption[],
  selectedKeys: string[]
): ICalendarOption[] {
  // Set позволяет проверять выбранность без повторного обхода массива ключей.
  const selectedKeySet = new Set(selectedKeys);

  // Исходные опции не мутируются, чтобы не изменять данные store и props.
  return options.map(option => ({
    ...option,
    used: selectedKeySet.has(option.key)
  }));
}
