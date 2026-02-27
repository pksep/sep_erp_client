const getStartTimeClass = (
  startTime?: string | Date,
  firstPlanReadyDate?: string | Date
): string => {
  if (!startTime) return '';

  const start = new Date(startTime).getTime();
  const now = new Date().getTime();

  // Условие 1: Опоздание (начало работ в прошлом относительно 'сейчас')
  if (start < now) {
    return 'color_red';
  }

  // Условие 2: Наложение на предыдущую операцию
  if (firstPlanReadyDate) {
    const firstPlanReady = new Date(firstPlanReadyDate).getTime();

    if (start < firstPlanReady) {
      return 'color_red';
    }
  }

  return '';
};

export default getStartTimeClass;
