/** Форматирует длительность в чч:мм, округляя до минуты и сохраняя знак. */
export const getDurationFromMinutes = (minutes: number): string => {
  // Округляем общую длительность до разбиения, чтобы минуты не достигали 60.
  if (!Number.isFinite(minutes)) return '-';

  const totalMinutes = Math.round(Math.abs(minutes));
  const hours = String(Math.floor(totalMinutes / 60)).padStart(2, '0');
  const remainder = String(totalMinutes % 60).padStart(2, '0');
  // Длительности свыше суток сохраняют полное число часов; ноль не имеет знака.
  const sign = minutes < 0 && totalMinutes > 0 ? '-' : '';

  return `${sign}${hours}:${remainder}`;
};

/** Форматирует минуты и, для отчётов о работе, малые доли часа. */
export const getTimeFromMinute = (
  minute: number,
  showSmallHours = false
): string => {
  if (!minute) {
    return '0.00 / 0';
  }

  const hours = minute / 60;
  // Четыре знака позволяют показать даже одну сотую минуты в часах.
  const displayHours =
    showSmallHours && hours > 0 && hours < 0.01
      ? Number(hours.toFixed(4))
      : Math.max(Number(hours.toFixed(2)), 0.01);

  return `${displayHours} / ${Number(minute.toFixed(2))}`;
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
