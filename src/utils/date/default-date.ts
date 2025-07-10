import { getUTCDate } from './get-utc-date';

import type { IRangeForDatePicker } from 'sep-yui';
import type { IConfigUTCDate } from '@/types/config-utc-date';

export const getDefaultDate = (
  year: number = 2020,
  config?: IConfigUTCDate
): IRangeForDatePicker => ({
  start: getUTCDate(new Date(year, 0, 1)),
  end: getUTCDate(new Date(), config)
});

export const areDatesEqual = (date1: Date, date2: Date): boolean => {
  if (!date1 || !date2) return false;
  return date1.getTime() === date2.getTime();
};

export const ONE_DAY = 24 * 60 * 60 * 1000;
