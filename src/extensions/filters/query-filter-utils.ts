import type { LocationQueryValue } from 'vue-router';

type QueryValue = LocationQueryValue | LocationQueryValue[];

/**
 * Возвращает первое строковое значение query-параметра.
 * @param value Значение query-параметра из vue-router.
 * @returns Строка из query или пустая строка.
 */
export const getQueryString = (value: QueryValue | undefined): string => {
  // Vue-router может вернуть массив, поэтому берем первое значение.
  return (Array.isArray(value) ? value[0] : value) || '';
};

/**
 * Возвращает массив строковых значений query-параметра.
 * @param value Значение query-параметра из vue-router.
 * @returns Массив непустых строк.
 */
export const getQueryStringArray = (
  value: QueryValue | undefined
): string[] => {
  // Приводим значение к массиву и убираем пустые элементы.
  return (Array.isArray(value) ? value : [value]).filter(
    (item): item is string => Boolean(item)
  );
};

/**
 * Возвращает boolean из query-параметра.
 * @param value Значение query-параметра из vue-router.
 * @returns true только для строкового значения "true".
 */
export const getQueryBoolean = (value: QueryValue | undefined): boolean => {
  // Активным считаем только строковое значение "true".
  return getQueryString(value) === 'true';
};

/**
 * Возвращает query-значение для boolean-фильтра.
 * @param value Текущее значение boolean-фильтра.
 * @returns Строка "true" для активного фильтра или undefined для очистки query.
 */
export const setQueryBoolean = (value: boolean): string | undefined => {
  // Неактивный фильтр очищается из query.
  return value ? 'true' : undefined;
};

/**
 * Возвращает число из query-параметра.
 * @param value Значение query-параметра из vue-router.
 * @param fallback Значение по умолчанию.
 * @returns Число из query или fallback, если значение некорректно.
 */
export function getQueryNumber(
  value: QueryValue | undefined,
  fallback?: number
): number;
export function getQueryNumber(
  value: QueryValue | undefined,
  fallback: null
): number | null;
export function getQueryNumber(
  value: QueryValue | undefined,
  fallback: number | null = 0
): number | null {
  // Нормализуем значение один раз, чтобы отличить пустой query от числа 0.
  const stringValue = getQueryString(value);

  // Пустое значение заменяем fallback.
  if (!stringValue) return fallback;

  // Преобразуем нормализованную строку в число.
  const numberValue = Number(stringValue);

  // Некорректное значение заменяем fallback.
  return Number.isNaN(numberValue) ? fallback : numberValue;
}

/**
 * Возвращает query-значение для числа.
 * @param value Текущее числовое значение фильтра.
 * @returns Строковое число или undefined для очистки query.
 */
export const setQueryNumber = (
  value: number | null | undefined
): string | undefined => {
  // null и undefined удаляют параметр из query.
  return value === null || value === undefined ? undefined : String(value);
};

/**
 * Возвращает массив чисел из query-параметра.
 * @param value Значение query-параметра из vue-router.
 * @returns Массив корректных чисел.
 */
export const getQueryNumberArray = (
  value: QueryValue | undefined
): number[] => {
  // Преобразуем каждую строку query в число.
  return getQueryStringArray(value)
    .map(Number)
    .filter(numberValue => !Number.isNaN(numberValue));
};

/**
 * Возвращает query-значение для массива чисел.
 * @param value Текущий массив числовых идентификаторов.
 * @returns Массив строк или undefined для очистки query.
 */
export const setQueryNumberArray = (
  value: number[] | null | undefined
): string[] | undefined => {
  // Пустой массив удаляет параметр из query.
  return value?.length ? value.map(String) : undefined;
};

/**
 * Возвращает query-значение для строки.
 * @param value Текущая строка фильтра.
 * @returns Строка без крайних пробелов или undefined для очистки query.
 */
export const setQueryString = (
  value: string | null | undefined
): string | undefined => {
  // Пустую строку удаляем из query.
  return value?.trim() || undefined;
};

/**
 * Возвращает query-значение для массива строк.
 * @param value Текущий массив строковых фильтров.
 * @returns Массив строк или undefined для очистки query.
 */
export const setQueryStringArray = (
  value: string[] | null | undefined
): string[] | undefined => {
  // Пустой массив удаляет параметр из query.
  return value?.length ? value : undefined;
};
