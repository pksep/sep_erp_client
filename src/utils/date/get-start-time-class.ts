const getStartTimeClass = (
  startTime?: string | Date,
  prevStartTime?: string | Date,
  prevDuration?: number
): string => {
  if (!startTime) return '';

  const start = new Date(startTime).getTime();
  const now = new Date().getTime();

  // Условие 1: Опоздание (начало работ в прошлом относительно 'сейчас')
  if (start < now) {
    return 'color_red';
  }

  // Условие 2: Наложение на предыдущую операцию
  if (prevStartTime) {
    const prevStart = new Date(prevStartTime).getTime();

    if (prevDuration !== undefined) {
      const prevEnd = prevStart + prevDuration * 60 * 1000;
      // Если текущая операция начинается раньше, чем закончилась предыдущая
      if (start < prevEnd) {
        return 'color_red';
      }
    } else {
      // Если длительность не указана, трактуем prevStartTime как границу (напр. расчетное время)
      if (start < prevStart) {
        return 'color_red';
      }
    }
  }

  return '';
};

export default getStartTimeClass;
