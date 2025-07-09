import type { IConfigUTCDate } from '@/types/config-utc-date';

export const getUTCDate = (
  date: Date,
  config: IConfigUTCDate = { isNow: false }
): Date => {
  if (!date) return;
  const dateObject = {
    year: date.getFullYear(),
    month: date.getMonth(),
    day: date.getDate()
  };
  const nowDate = !config.isNow
    ? new Date(new Date().setHours(0, 0, 0, 0))
    : new Date();
  return new Date(
    Date.UTC(
      dateObject.year,
      dateObject.month,
      dateObject.day,
      nowDate.getHours(),
      nowDate.getMinutes(),
      nowDate.getSeconds()
    )
  );
};

export const convertUTCToLocal = utcDateString => {
  const date = new Date(utcDateString);

  const timezoneOffsetMinutes = date.getTimezoneOffset();
  const timezoneOffsetHours = -timezoneOffsetMinutes / 60;

  const offsetMs = timezoneOffsetHours * 60 * 60 * 1000;
  const localDate = new Date(date.getTime() + offsetMs);

  const isoString = localDate.toISOString();

  return isoString;
};
