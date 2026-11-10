import { floatingCalendarDateFromIso } from '@/utils/date/floating-calendar-date';

/** Возвращает подпись дня недели, сохраняя календарную дату ресурса. */
export const getWorkloadWeekday = (date: string): string => {
  // Общий парсер не сдвигает ISO-день в часовом поясе браузера.
  return floatingCalendarDateFromIso(date)
    .toLocaleDateString('ru-RU', { weekday: 'short' })
    .toLocaleUpperCase('ru-RU');
};

/** Выделяет субботу и воскресенье независимо от сохранённой рабочей нормы. */
export const isWorkloadWeekend = (date: string): boolean => {
  // Рабочая смена в выходной не меняет его календарный день недели.
  const weekday = floatingCalendarDateFromIso(date).getDay();

  return weekday === 0 || weekday === 6;
};
