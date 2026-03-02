const getStartTimeClass = (
  startTime?: string | Date,
  isHasIncorrectTime?: boolean
): string => {
  if (!startTime) return '';

  const start = new Date(startTime).getTime();
  const now = new Date().getTime();

  // Условие 1: Опоздание (начало работ в прошлом относительно 'сейчас')
  if (start < now) {
    return 'color_red';
  }

  // Условие 2: Наложение на предыдущую операцию
  if (isHasIncorrectTime) {
    return 'color_red';
  }

  return '';
};

export default getStartTimeClass;
