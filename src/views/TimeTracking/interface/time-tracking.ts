export type TimeSource = 'task' | 'work' | 'manual';

/** Адресует исходную сущность, не смешивая ID задачи, записи времени и отметки. */
export type ITimeRecord =
  | { kind: 'task'; taskId: number; projectId: number }
  | { kind: 'work'; markId: number }
  | { kind: 'manual' };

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
  record: ITimeRecord;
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
  employeeKey?: string;
  employee?: string;
  date?: string;
  source?: TimeSource;
}
