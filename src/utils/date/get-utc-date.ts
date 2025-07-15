export const getUTCDate = (date: Date): Date => {
  if (!date) return;
  const dateObject = {
    year: date.getFullYear(),
    month: date.getMonth(),
    day: date.getDate()
  };
  return new Date(Date.UTC(dateObject.year, dateObject.month, dateObject.day));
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
