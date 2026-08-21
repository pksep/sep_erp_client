import type { ICalendarOption } from '@/views/Calendar/interfaces/calendar';
import { OptionsObject } from '@pksep/yui';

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
): OptionsObject[] {
  // Set позволяет проверять выбранность без повторного обхода массива ключей.
  const selectedKeySet = new Set(selectedKeys);

  // Исходные опции не мутируются, чтобы не изменять данные store и props.
  return options.map(option => ({
    key: option.key,
    value: option.value,
    used: selectedKeySet.has(option.key)
  }));
}

/**
 * Формирует многострочный текст tooltip из выбранных сотрудников календаря.
 * @param options - Полный список сотрудников фильтра.
 * @param selectedKeys - Идентификаторы выбранных сотрудников в порядке выбора.
 * @returns Имена выбранных сотрудников, разделённые переводами строки.
 */
export function getSelectedCalendarUsersTooltip(
  options: ICalendarOption[],
  selectedKeys: string[]
): string {
  // Сохраняем порядок выбора и используем расширенную подпись, если она задана.
  const selectedUserLabels = selectedKeys.map(selectedKey => {
    const selectedOption = options.find(option => option.key === selectedKey);
    return selectedOption?.hint || selectedOption?.value;
  });

  // Неизвестные ключи не должны создавать пустые строки в tooltip.
  return selectedUserLabels.filter(Boolean).join('\n');
}
