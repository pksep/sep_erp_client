export type TimeSource = 'task' | 'work';

export interface ITimeEntry {
  key: string;
  employeeKey: string;
  employee: string;
  serviceNumber: string;
  date: string;
  minutes: number;
  source: TimeSource;
  title: string;
  context: string;
  comment: string;
  href: string;
}

export interface ITimeRow {
  key: string;
  employee: string;
  serviceNumber: string;
  total: number;
  days: Record<string, number>;
}

export interface ITimeDay {
  key: string;
  label: string;
  weekday: string;
  weekend: boolean;
}

export interface ITimeWeek {
  key: string;
  label: string;
  span: number;
}

export interface ITimePeriod {
  start: Date;
  end: Date;
}

export interface ITimeSelection {
  employeeKey: string;
  date: string;
  employee: string;
}
