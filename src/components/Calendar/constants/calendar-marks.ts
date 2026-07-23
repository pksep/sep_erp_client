import type { CalendarMarkType } from '@/api/calendar';
import type { ICalendarMarkOption } from '@/components/Calendar/interfaces/calendar-mark';

export const CALENDAR_MARK_OPTIONS: ICalendarMarkOption[] = [
  { key: 'vacation', value: 'Отпуск' },
  { key: 'holiday', value: 'Праздник' },
  { key: 'day_off', value: 'Выходной' },
  { key: 'sick_leave', value: 'Больничный' },
  { key: 'shortened_day', value: 'Сокращённый день' }
];

export const CALENDAR_MARK_LABELS: Record<CalendarMarkType, string> =
  CALENDAR_MARK_OPTIONS.reduce(
    (labels, option) => ({ ...labels, [option.key]: option.value }),
    {} as Record<CalendarMarkType, string>
  );
