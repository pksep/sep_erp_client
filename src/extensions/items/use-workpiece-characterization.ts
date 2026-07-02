import { ModelMaterial, TypeMaterialCharZnachEnum } from '@pksep/zod-shared';
import { getWorkpieceUnitLabel } from '@/components/Materials/constants/workpiece-unit-labels';

type TWorkpieceCharacteristicKey =
  | 'length'
  | 'width'
  | 'height'
  | 'wallThickness'
  | 'outsideDiameter'
  | 'thickness'
  | 'areaCrossSectional'
  | 'acrossFlats'
  | 'massPerMeter';

type TWorkpieceDefaultValues = Record<string, any> | null | undefined;

const getDisplayUnitLabel = (unit: string): string => {
  return getWorkpieceUnitLabel(unit);
};

const CHARACTERISTIC_CONFIG: Array<{
  key: TWorkpieceCharacteristicKey;
  name: string;
  defaultUnit: string;
}> = [
  { key: 'length', name: 'Длина (Д)', defaultUnit: 'mm' },
  { key: 'width', name: 'Ширина (Ш)', defaultUnit: 'mm' },
  { key: 'height', name: 'Высота (В)', defaultUnit: 'mm' },
  {
    key: 'wallThickness',
    name: 'Толщина стенки (ТС)',
    defaultUnit: 'mm'
  },
  { key: 'outsideDiameter', name: 'Диаметр (НД)', defaultUnit: 'mm' },
  { key: 'thickness', name: 'Толщина (Т)', defaultUnit: 'mm' },
  {
    key: 'areaCrossSectional',
    name: 'Площадь сечения (ПС)',
    defaultUnit: 'm2'
  },
  {
    key: 'acrossFlats',
    name: 'Размер под ключ (S)',
    defaultUnit: 'mm'
  },
  {
    key: 'massPerMeter',
    name: 'Масса погонного метра (МПМ)',
    defaultUnit: 'kg/m'
  }
];

const hasWorkpieceMassFormula = (
  material: ModelMaterial | null | undefined
): boolean => {
  return Boolean(material?.typeMaterial?.workpieceMassFormulaKey);
};

const getMaterialCharacteristic = (
  material: ModelMaterial | null | undefined,
  key: TWorkpieceCharacteristicKey | 'density'
) => {
  return material?.characteristics?.[key];
};

const getTypeMaterialCharacteristic = (
  material: ModelMaterial | null | undefined,
  key: TWorkpieceCharacteristicKey
) => {
  return material?.typeMaterial?.characteristics?.[key];
};

const getCharacteristicValue = (primaryValue: any, fallbackValue: any) => {
  return primaryValue || fallbackValue || 0;
};

const getCharacteristicUnit = (
  material: ModelMaterial | null | undefined,
  key: TWorkpieceCharacteristicKey,
  defaultUnit: string
): string => {
  return getDisplayUnitLabel(
    getMaterialCharacteristic(material, key)?.shortName ||
      getTypeMaterialCharacteristic(material, key)?.shortName ||
      defaultUnit
  );
};

const shouldShowCharacteristic = (
  material: ModelMaterial | null | undefined,
  key: TWorkpieceCharacteristicKey
): boolean => {
  if (!material) return false;

  const typeCharacteristic = getTypeMaterialCharacteristic(material, key);

  if (typeCharacteristic?.znach !== undefined) {
    return Boolean(typeCharacteristic.znach);
  }

  return Boolean(getMaterialCharacteristic(material, key)?.used);
};

const isCharacteristicEditable = (
  material: ModelMaterial | null | undefined,
  key: TWorkpieceCharacteristicKey
): boolean => {
  if (!material) {
    return false;
  }

  const typeCharacteristic = getTypeMaterialCharacteristic(material, key);

  if (!typeCharacteristic?.znach) {
    return false;
  }

  return typeCharacteristic.znach !== TypeMaterialCharZnachEnum.permanent;
};

const shouldShowDensity = (
  material: ModelMaterial | null | undefined
): boolean => {
  if (!material?.characteristics?.density) return false;

  if (!hasWorkpieceMassFormula(material)) {
    return Boolean(material.characteristics.density.used);
  }

  return Boolean(material.characteristics.density.znach);
};

export const useWorkpieceCharacterizationItems = (
  material: ModelMaterial,
  defaultValue: TWorkpieceDefaultValues
) => {
  const result = [];

  for (const characteristic of CHARACTERISTIC_CONFIG) {
    if (!shouldShowCharacteristic(material, characteristic.key)) {
      continue;
    }

    result.push({
      name: characteristic.name,
      key: characteristic.key,
      ez: getCharacteristicUnit(
        material,
        characteristic.key,
        characteristic.defaultUnit
      ),
      znach: getCharacteristicValue(
        getMaterialCharacteristic(material, characteristic.key)?.znach,
        defaultValue?.[characteristic.key]
      ),
      editable: isCharacteristicEditable(material, characteristic.key)
    });
  }

  if (shouldShowDensity(material)) {
    result.push({
      name: 'Плотность (П)',
      key: 'density',
      ez: getDisplayUnitLabel(
        material?.characteristics?.density?.shortName || 'kg/m3'
      ),
      znach: getCharacteristicValue(
        material?.characteristics?.density?.znach,
        defaultValue?.density
      ),
      editable: false
    });
  }

  result.push({
    name: 'Расчетная масса заготовки',
    ez: getDisplayUnitLabel('kg'),
    key: 'mass',
    znach: material?.characteristics?.mass?.znach || defaultValue?.mass || 0,
    editable: false
  });

  result.push({
    name: 'Отходы',
    key: 'trash',
    ez: getDisplayUnitLabel('kg'),
    znach: defaultValue?.trash || 0,
    editable: false
  });

  return result;
};
