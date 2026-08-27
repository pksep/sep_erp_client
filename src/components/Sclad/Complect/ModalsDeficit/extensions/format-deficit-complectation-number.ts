const DEFICIT_COMPLECTATION_FRACTION_DIGITS = 2;

/**
 * Возвращает число дефицита без хвостов после операций с дробями
 * @param value
 */
export const formatDeficitComplectationNumber = (value: number): string => {
  const preparedValue = Number(value || 0);

  if (Number.isNaN(preparedValue)) return '0';

  const roundedValue = Number(
    preparedValue.toFixed(DEFICIT_COMPLECTATION_FRACTION_DIGITS)
  );

  if (Object.is(roundedValue, -0)) return '0';

  return String(roundedValue);
};
