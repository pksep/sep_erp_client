import type { IConfigUTCDate } from '@/types/config-utc-date';

const getUTCDate = (
  date: Date,
  config: IConfigUTCDate = { isNow: false }
): Date => {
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

export default getUTCDate;
