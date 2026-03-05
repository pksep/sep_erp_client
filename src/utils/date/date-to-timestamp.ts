/**
 * Преобразует значение даты (`string | Date`) из ISO в timestamp (миллисекунды).
 */
export const convertToTimestamp = (value: string | Date): number => {
  return value instanceof Date ? value.getTime() : new Date(value).getTime();
};
