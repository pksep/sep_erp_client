export const areDatesEqual = (date1: Date, date2: Date): boolean => {
  if (!date1 || !date2) return false;
  return date1.getTime() === date2.getTime();
};

export const getTimeMinutes = (minutes: number): string => {
  const minutesFormated = Number(Number(minutes).toFixed(2));
  const hour = Number(minutesFormated / 60).toFixed(2);
  return `${hour} / ${minutesFormated}`;
};

export const getTime = (hour: number): string => {
  const minuts = Number((hour * 60).toFixed(2));
  hour = Number(hour.toFixed(2));
  return `${hour} / ${minuts}`;
};
