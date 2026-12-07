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

/** Сохраняет контракт форматтера табло, используя общий формат длительности. */
export const getTimeHoursAndMinutes = (minute: number): string => {
  // В табло некорректное числовое значение, как и прежде, отображается нулём.
  return getDurationFromMinutes(Number.isFinite(minute) ? minute : 0);
};

/** Форматирует минуты в чч:мм; второй аргумент сохранён для совместимости вызовов. */
export const getTimeFromMinute = (
  minute: number,
  showSmallHours = false
): string => {
  // Все экраны используют минутную точность независимо от прежнего режима.
  void showSmallHours;

  return getDurationFromMinutes(minute || 0);
};

/** Форматирует исходные часы в чч:мм без изменения числовой модели. */
export const getTimeFromHour = (hour: number): string => {
  // Часы переводятся в минуты до единственного округления для отображения.

  return getDurationFromMinutes((hour || 0) * 60);
};

/** Показывает рабочие минуты просрочки в общем формате чч:мм. */
export const getTimeHoursFromMinutes = (minutes: number): string => {
  // Сохраняем знак и ноль: отсутствие даты обрабатывает вызывающий код.

  return getDurationFromMinutes(minutes);
};

/** Определяет параметры, числовое значение которых хранится в часах. */
export const isHourUnit = (unit: unknown): boolean => {
  // Единицы других величин не включают режим ввода длительности.
  return /^(?:ч\.?|час(?:а|ов|ы)?|н[-/]ч)$/.test(
    String(unit ?? '')
      .trim()
      .toLowerCase()
  );
};

/** Обновляет подписи столбцов, в том числе из опубликованных настроек экспорта. */
export const formatDurationLabel = (label: string): string => {
  // Числа и поля настроек не меняются: преобразуется только подпись единиц.
  return label
    .replace(/(?:н-)?ч\/мин\.?/g, 'чч:мм')
    .replace(
      /((?:Просрочка|Норма времени|Время|время|Трудоемкость|трудоемкость|Кол-во|Итого)[^,\n]*),\s*ч\.?(?=$|\s)/g,
      '$1, чч:мм'
    );
};
