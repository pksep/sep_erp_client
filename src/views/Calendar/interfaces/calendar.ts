import type { CSSProperties } from 'vue';
import type { ICalendarEvent } from '@/api/calendar';

export type CalendarViewMode = 'day' | 'week' | 'month' | 'year';

export interface ICalendarCreateContext {
  date: Date;
  startAt: Date | null;
  endAt: Date | null;
}

export interface ICalendarOption {
  key: string;
  value: string;
  hint?: string;
  used?: boolean;
}

export interface ICalendarEventLayout {
  event: ICalendarEvent;
  stacked: boolean;
  style: CSSProperties;
}

export interface ICalendarEventLayoutCandidate {
  event: ICalendarEvent;
  start: number;
  end: number;
}

export interface ICalendarEventColumnLayout
  extends ICalendarEventLayoutCandidate {
  columnIndex: number;
  columnSpan: number;
  columnCount: number;
  layer: number;
}

export interface IYearCalendarDay {
  date: Date;
  key: string;
  isOutside: boolean;
  isToday: boolean;
  events: ICalendarEvent[];
}

export interface IYearCalendarMonth {
  date: Date;
  key: string;
  label: string;
  isCurrent: boolean;
  days: IYearCalendarDay[];
}

export interface ICalendarTimeGridExpose {
  scrollToOffset: (offset: number) => void;
}

export interface ICalendarToolbarProps {
  currentViewMode: CalendarViewMode;
  selectedMonthName: string;
  selectedMonthYear: string;
  selectedViewModeLabel: string;
  viewModeOptions: ICalendarOption[];
  projectOptions: ICalendarOption[];
  selectedProjectKey: string;
  showUserFilter: boolean;
  userOptions: ICalendarOption[];
  selectedUserKeys: string[];
}

export interface ICalendarToolbarEmits {
  (event: 'create'): void;
  (event: 'today'): void;
  (event: 'shift', direction: -1 | 1): void;
  (event: 'view-mode-change', mode: string): void;
  (event: 'update:selectedProjectKey', projectKey: string): void;
  (event: 'project-change'): void;
  (event: 'update:selectedUserKeys', userKeys: string[]): void;
  (event: 'user-change'): void;
}

export interface ICalendarTimeGridProps {
  viewMode: Extract<CalendarViewMode, 'day' | 'week'>;
  isLoading: boolean;
  visibleDays: Date[];
  timeSlots: string[];
  gridStyle: CSSProperties;
  currentTimeStyle: CSSProperties;
  isToday: (day: Date) => boolean;
  isWeekend: (day: Date) => boolean;
  weekdayLabel: (day: Date) => string;
  eventLayoutsForDay: (day: Date) => ICalendarEventLayout[];
  formatEventTime: (event: ICalendarEvent) => string;
  participantLabel: (event: ICalendarEvent) => string;
}

export interface ICalendarTimeGridEmits {
  (event: 'create', context: ICalendarCreateContext): void;
  (event: 'open-event', calendarEvent: ICalendarEvent): void;
}

export interface ICalendarMonthGridProps {
  isLoading: boolean;
  visibleDays: Date[];
  weekdays: string[];
  isWeekend: (day: Date) => boolean;
  isOutsideSelectedMonth: (day: Date) => boolean;
  isToday: (day: Date) => boolean;
  eventsForDay: (day: Date) => ICalendarEvent[];
  formatEventTime: (event: ICalendarEvent) => string;
}

export interface ICalendarMonthGridEmits {
  (event: 'create', context: ICalendarCreateContext): void;
  (event: 'open-event', calendarEvent: ICalendarEvent): void;
}

export interface ICalendarYearGridProps {
  isLoading: boolean;
  months: IYearCalendarMonth[];
  weekdays: string[];
  activePopoverDateKey: string | null;
  yearDayAriaLabel: (day: IYearCalendarDay) => string;
  yearDayPopoverTitle: (day: Date) => string;
  formatEventTime: (event: ICalendarEvent) => string;
}

export interface ICalendarYearGridEmits {
  (event: 'create', context: ICalendarCreateContext): void;
  (event: 'toggle-day', dateKey: string): void;
  (event: 'close-day', dateKey: string): void;
  (event: 'close-popover'): void;
  (event: 'open-event', calendarEvent: ICalendarEvent): void;
}
