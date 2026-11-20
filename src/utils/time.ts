export const getTimeFromMinute = (minute: number) => {
  if (!minute) {
    return '0.00 / 0';
  }
  return (
    Math.max(Number((minute / 60).toFixed(2)), 0.01) +
    ' / ' +
    Number(minute.toFixed(2))
  );
};

export const getTimeFromHour = (hour: number) => {
  if (!hour) {
    return '0.00 / 0';
  }
  return (
    Number(Number(hour).toFixed(2)) + ' / ' + Number((hour * 60).toFixed(0))
  );
};

/** Преобразует рабочие минуты в часы с двумя знаками для колонок просрочки. */
export const getTimeHoursFromMinutes = (minutes: number): string => {
  // Сохраняем знак и ноль: отсутствие даты обрабатывает вызывающий код.
  return Number(minutes / 60).toFixed(2);
};
