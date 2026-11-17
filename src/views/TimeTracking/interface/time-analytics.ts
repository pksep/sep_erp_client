import type { ITimeDay, ITimeEntry, ITimeRow } from './time-tracking';

export interface ITimeAnalyticsDay {
  key: string;
  label: string;
  task: number;
  work: number;
  manual: number;
  tasks: number;
  marks: number;
}

export interface ITimeAnalyticsEmployee {
  key: string;
  employee: string;
  task: number;
  work: number;
  manual: number;
  total: number;
}

export interface ITimeAnalytics {
  days: ITimeAnalyticsDay[];
  employees: ITimeAnalyticsEmployee[];
  total: number;
  task: number;
  work: number;
  manual: number;
  tasks: number;
  marks: number;
  activeDays: number;
  averageMinutes: number;
}

export interface ITimeAnalyticsProps {
  entries: ITimeEntry[];
  days: ITimeDay[];
  employees: Pick<ITimeRow, 'key' | 'employee' | 'serviceNumber'>[];
  loading: boolean;
  error: string;
}
