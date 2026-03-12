import { convertToTimestamp } from './date-to-timestamp';

/**
 * Возвращает CSS-класс для отображения времени начала работ.
 * Условия:
 * - Если время начала уже прошло относительно текущего времени — возвращается `color_red`
 * - Если операция накладывается на предыдущую (`hasOverlappingStartTime`) — возвращается `color_red`
 */
const getStartTimeClass = (
  startTime?: string | Date,
  hasOverlappingStartTime?: boolean
): string => {
  if (!startTime) return '';

  const startTimestamp = convertToTimestamp(startTime);

  if (startTimestamp < Date.now() || hasOverlappingStartTime) {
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

export { getStartTimeClass, getCheckLateStartTime, getCheckOverlayStartTime };
