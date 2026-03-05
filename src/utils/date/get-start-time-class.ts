import { convertToTimestamp } from './date-to-timestamp';

/**
 * Возвращает CSS-класс для отображения времени начала работ.
 * Условия:
 * - Если время начала уже прошло относительно текущего времени — возвращается `color_red`
 * - Если операция накладывается на предыдущую (`isHasIncorrectDate`) — возвращается `color_red`
 */
const getStartTimeClass = (
  startTime?: string | Date,
  isHasIncorrectDate?: boolean
): string => {
  if (!startTime) return '';

  const startTimestamp = convertToTimestamp(startTime);

  if (startTimestamp < Date.now() || isHasIncorrectDate) {
    return 'color_red';
  }

  return '';
};

export default getStartTimeClass;
