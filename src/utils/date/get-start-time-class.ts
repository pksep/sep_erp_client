const parseDate = (value: string): Date => {
  const [datePart, timePart] = value.split(' ');
  const [day, month, year] = datePart.split('.').map(Number);
  const [hours = 0, minutes = 0] = (timePart || '').split(':').map(Number);

  return new Date(year, month - 1, day, hours, minutes);
};

const getStartTimeClass = (
  startTime?: string | Date,
  isHasIncorrectDate?: boolean
): string => {
  if (!startTime) return '';

  const start =
    typeof startTime === 'string'
      ? parseDate(startTime).getTime()
      : startTime.getTime();

  const now = Date.now();

  // Условие 1: Опоздание (начало работ в прошлом относительно 'сейчас')
  if (start < now) {
    return 'color_red';
  }

  // Условие 2: Наложение на предыдущую операцию
  if (isHasIncorrectDate) {
    return 'color_red';
  }

  return '';
};

export default getStartTimeClass;
