/**
 * Парсит строку даты формата dd.mm.yyyy hh:mm в дату
 */
const parseDate = (value: string): Date => {
  const [datePart, timePart] = value.split(' ');
  const [day, month, year] = datePart.split('.').map(Number);
  const [hours = 0, minutes = 0] = (timePart || '').split(':').map(Number);

  return new Date(year, month - 1, day, hours, minutes);
};

/**
 * Преобразует значение даты (`string | Date`) в timestamp
 * Ожидается формат dd.mm.yyyy hh:mm
 */
export const convertToTimestamp = (value: string | Date): number => {
  return (value instanceof Date ? value : parseDate(value)).getTime();
};
