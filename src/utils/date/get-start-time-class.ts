import type { OperationDateValue } from './interface/operation-date-alert';

/** Возвращает цвет начала работ по исходным датам текущей и предыдущей операции. */
const getStartTimeClass = (
  startTime?: OperationDateValue,
  previousOperationEndTime?: OperationDateValue
): string => {
  if (!startTime) return '';

  const isLate = getCheckLateStartTime(startTime);

  // Условие 1: Опоздание (начало работ в прошлом относительно 'сейчас')
  if (isLate) {
    return 'color_red';
  }

  const isOverlay = getCheckOverlayStartTime(
    startTime,
    previousOperationEndTime
  );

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
const getCheckLateStartTime = (startTime?: OperationDateValue): boolean => {
  if (!startTime) return false;

  const start = new Date(startTime).getTime();
  const now = new Date().getTime();

  return start < now;
};

/**
 * Проверка наложения на предыдущую операцию
 * @param startTime
 * @param previousOperationEndTime Расчётное окончание предыдущей операции.
 * @returns
 */
const getCheckOverlayStartTime = (
  startTime?: OperationDateValue,
  previousOperationEndTime?: OperationDateValue
): boolean => {
  if (!startTime) return false;

  if (!previousOperationEndTime) return false;

  const start = new Date(startTime).getTime();
  const previousEnd = new Date(previousOperationEndTime).getTime();

  return start < previousEnd;
};

export default getStartTimeClass;

export { getCheckLateStartTime, getCheckOverlayStartTime };
