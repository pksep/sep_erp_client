import {
  defaultworkpieceCharacterization,
  defailtCharacteristicValue,
  type DetalWorkpieceCharacteristics
} from '@pksep/zod-shared';
import type {
  IDetalCharacteristicFormItem,
  IWorkpieceCharacteristicFormItem
} from '@/layouts/interfaces/interfaces';

/**
 * Приводит значение числового поля формы к числу для серверного DTO.
 * Поддерживаем десятичную запятую, которую пользователь может ввести вручную.
 */
const normalizeFormNumber = (value: unknown): number => {
  // Пустое или некорректное значение отправляем как безопасный ноль.
  if (value === null || value === undefined || value === '') return 0;

  // Нормализуем локальный формат дробного числа перед преобразованием.
  const normalizedValue =
    typeof value === 'string' ? value.trim().replace(',', '.') : value;
  const numericValue = Number(normalizedValue);

  // Не допускаем NaN и Infinity в JSON-поле характеристик заготовки.
  return Number.isFinite(numericValue) ? numericValue : 0;
};

/**
 * Готовит характеристики детали к строгой Zod-проверке.
 * Старым деталям без обязательной строки массы возвращаем штатное значение.
 */
export const getDetalCharacteristicsPayload = (
  characteristics: IDetalCharacteristicFormItem[] | null | undefined
): IDetalCharacteristicFormItem[] => {
  // Новые и старые детали должны содержать хотя бы характеристику массы.
  const source = characteristics?.length
    ? characteristics
    : defailtCharacteristicValue;

  return source.map((item, index) => {
    // Для первой строки используем канонические поля массы как fallback.
    const fallback = index === 0 ? defailtCharacteristicValue[0] : null;

    return {
      ...item,
      name: item?.name ?? fallback?.name ?? '',
      ez: item?.ez ?? fallback?.ez ?? '',
      znach: item?.znach ?? fallback?.znach ?? 0
    };
  });
};

/**
 * Собирает полный числовой объект характеристик заготовки для серверного DTO.
 * Расчётные mass и trash оставляем нулевыми: их источником истины является сервер.
 */
export const getWorkpieceCharacteristicsPayload = (
  characteristics: IWorkpieceCharacteristicFormItem[] | null | undefined
): DetalWorkpieceCharacteristics => {
  // Клонируем вложенный dxl, чтобы не изменять общий объект значений по умолчанию.
  const payload: DetalWorkpieceCharacteristics = {
    ...defaultworkpieceCharacterization,
    dxl: { ...defaultworkpieceCharacterization.dxl }
  };
  const numericPayload = payload as unknown as Record<string, number>;

  for (const item of characteristics || []) {
    const key = item?.key;

    // Служебные и неизвестные поля не должны переопределять серверные расчёты.
    if (
      !key ||
      key === 'dxl' ||
      key === 'mass' ||
      key === 'trash' ||
      !Object.prototype.hasOwnProperty.call(payload, key)
    ) {
      continue;
    }

    // Все характеристики в multipart JSON отправляем в одном числовом формате.
    numericPayload[key] = normalizeFormNumber(item.znach);
  }

  return payload;
};
