import {
  EdizmNameById,
  IUnitsMeasurement,
  ModelEdizm
} from '@pksep/zod-shared';

/** Формирует подписи потребности из складских штук по правилам таблицы дефицитов. */
export const getMaterialDemandLabels = (
  quantity: number | null | undefined,
  units: IUnitsMeasurement[],
  measurements: ModelEdizm[],
  translateUnit: (shortName: string) => string
): string[] => {
  // Штуки всегда относятся к исходному серверному значению, а не к базовой ЕИ.
  const rates = new Map<number, number>([[1, 1]]);

  for (const unit of units) {
    // Показываем только настроенные ЕИ с пригодным коэффициентом, без дублей.
    if (
      !rates.has(unit.unitTypeId) &&
      Number.isFinite(unit.convertRate) &&
      unit.convertRate > 0
    ) {
      rates.set(unit.unitTypeId, unit.convertRate);
    }
  }

  // Справочник поддерживает в том числе м² и пользовательские единицы.
  return Array.from(rates, ([unitId, rate]) => {
    const measurement = measurements.find(item => item.id === unitId);
    const shortName = measurement?.short_name || EdizmNameById[unitId];
    const label = shortName ? translateUnit(shortName) : `ЕИ ${unitId}`;
    const value = quantity == null ? 0 : quantity * rate;
    // Убираем погрешность отображения 0.1 * 3, сохраняя дробные величины.
    const number = Number.isFinite(value)
      ? String(Number(value.toPrecision(15)))
      : '—';

    return `${number} ${label}`;
  });
};
