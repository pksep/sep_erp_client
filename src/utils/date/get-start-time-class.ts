const getStartTimeClass = (
  startTime?: string | Date,
  firstPlanReadyDate?: string | Date
): string => {
  if (!startTime) return '';

  const isLate = getCheckLateStartTime(startTime);

  // Условие 1: Опоздание (начало работ в прошлом относительно 'сейчас')
  if (isLate) {
    return 'color_red';
  }

  const isOverlay = getCheckOverlayStartTime(startTime, firstPlanReadyDate);

  // Условие 2: Наложение на предыдущую операцию
  if (isOverlay) {
    return 'color_red';
  }

  return '';
};

/**
 * Проверка на опаздание (начало работ в прошлом относительно 'сейчас')
 * @param startTime
 * @returns
 */
const getCheckLateStartTime = (startTime?: string | Date): boolean => {
  if (!startTime) return false;

  const start = new Date(startTime).getTime();
  const now = new Date().getTime();

  return start < now;
};

/**
 * Проверка наложения на предыдущую операцию
 * @param startTime
 * @param firstPlanReadyDate
 * @returns
 */
const getCheckOverlayStartTime = (
  startTime?: string | Date,
  firstPlanReadyDate?: string | Date
): boolean => {
  if (!startTime) return false;

  if (!firstPlanReadyDate) return false;

  const start = new Date(startTime).getTime();
  const firstPlanReady = new Date(firstPlanReadyDate).getTime();

  return start < firstPlanReady;
};

export default getStartTimeClass;

export { getCheckLateStartTime, getCheckOverlayStartTime };
