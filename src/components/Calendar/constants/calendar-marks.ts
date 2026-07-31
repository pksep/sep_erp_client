import type { CalendarMarkType } from '@/api/calendar';
import { BadgesTypeEnum } from '@pksep/yui';
import type {
  ICalendarMarkFilterOption,
  ICalendarMarkOption
} from '@/components/Calendar/interfaces/calendar-mark';

export const CALENDAR_MARK_OPTIONS: ICalendarMarkOption[] = [
  { key: 'vacation', value: 'Отпуск' },
  { key: 'holiday', value: 'Праздник' },
  { key: 'day_off', value: 'Выходной' },
  { key: 'sick_leave', value: 'Больничный' },
  { key: 'shortened_day', value: 'Сокращённый день' }
];

const CALENDAR_MARK_BADGE_TYPES: Record<CalendarMarkType, BadgesTypeEnum> = {
  vacation: BadgesTypeEnum.green,
  holiday: BadgesTypeEnum.red,
  day_off: BadgesTypeEnum.lightBlue,
  sick_leave: BadgesTypeEnum.orange,
  shortened_day: BadgesTypeEnum.pink
};

export const CALENDAR_MARK_FILTER_OPTIONS: ICalendarMarkFilterOption[] =
  CALENDAR_MARK_OPTIONS.map(option => ({
    value: option.key,
    label: option.value,
    type: CALENDAR_MARK_BADGE_TYPES[option.key]
  }));

export const CALENDAR_MARK_LABELS: Record<CalendarMarkType, string> =
  CALENDAR_MARK_OPTIONS.reduce(
    (labels, option) => ({ ...labels, [option.key]: option.value }),
    {} as Record<CalendarMarkType, string>
  );
