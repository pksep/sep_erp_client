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
export const getQueryNumber = (
  value: QueryValue | undefined,
  fallback = 0
): number => {
  // Преобразуем нормализованную строку в число.
  const numberValue = Number(getQueryString(value));

  // Некорректное значение заменяем fallback.
  return Number.isNaN(numberValue) ? fallback : numberValue;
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
