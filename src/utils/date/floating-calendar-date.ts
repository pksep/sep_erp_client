const ISO_DATE_PREFIX_PATTERN = /^(\d{4})-(\d{2})-(\d{2})/;

/**
 * Читает календарную дату из ISO-строки без применения часового пояса браузера.
 */
export function floatingCalendarDateFromIso(value: string): Date {
  // Для плавающей даты значимы только год, месяц и день в начале ISO-строки.
  const match = ISO_DATE_PREFIX_PATTERN.exec(value);
  if (!match) return new Date(value);

  // Создаём локальную Date с теми же календарными компонентами для UI-компонентов.
  const [, year, month, day] = match;
  return new Date(Number(year), Number(month) - 1, Number(day));
}

/**
 * Сериализует локально выбранный календарный день как нейтральную UTC-полночь.
 */
export function floatingCalendarDateToIso(value: Date): string {
  // UTC-конструктор не применяет смещение текущего часового пояса к выбранному дню.
  return new Date(
    Date.UTC(value.getFullYear(), value.getMonth(), value.getDate())
  ).toISOString();
}
