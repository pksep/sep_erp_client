export const WORKPIECE_UNIT_LABELS: Record<string, string> = {
  mm: 'мм',
  m2: 'м.кв',
  'kg/m3': 'кг/м.куб',
  'kg/m': 'кг/м',
  kg: 'кг'
};

export const getWorkpieceUnitLabel = (unit: string): string => {
  return WORKPIECE_UNIT_LABELS[unit] || unit;
};
