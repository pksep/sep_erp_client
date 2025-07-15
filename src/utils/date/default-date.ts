import { getUTCDate } from './get-utc-date';

import { getLastTime } from 'sep-yui';
import type { IRangeForDatePicker } from 'sep-yui';

export const getDefaultDate = (year: number = 2020): IRangeForDatePicker => ({
  start: getUTCDate(new Date(new Date(year, 0, 1).setHours(0, 0, 0, 0))),
  end: getLastTime(new Date())
});

export const areDatesEqual = (date1: Date, date2: Date): boolean => {
  if (!date1 || !date2) return false;
  return date1.getTime() === date2.getTime();
};
