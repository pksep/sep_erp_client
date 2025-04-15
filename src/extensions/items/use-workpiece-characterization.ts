import { MaterialCharacterTypeEnum } from '@/components/Materials/enums/enums';
import { ModelMaterial } from '@sep-erp-server/zod-shared';

export const useWorkpieceCharacterizationItems = (
  material: ModelMaterial,
  defaultValue
) => {
  const result = [];

  if (material?.typeMaterial?.characteristics['length'].znach) {
    result.push({
      name: 'Длина (Д)',
      key: 'length',
      ez: 'мм',
      znach:
        defaultValue?.['length'] || material.characteristics['length'].znach,
      editable:
        material?.typeMaterial?.characteristics['length'].znach !==
        MaterialCharacterTypeEnum.permanent
    });
  }

  if (material?.typeMaterial?.characteristics['width'].znach) {
    result.push({
      name: 'Ширина (Ш)',
      key: 'width',
      ez: 'мм',
      znach: defaultValue?.['width'] || material.characteristics['width'].znach,
      editable:
        material?.typeMaterial?.characteristics['width'].znach !==
        MaterialCharacterTypeEnum.permanent
    });
  }

  if (material?.typeMaterial?.characteristics['height'].znach) {
    result.push({
      name: 'Высота (В)',
      key: 'height',
      ez: 'мм',
      znach:
        defaultValue?.['height'] || material.characteristics['height'].znach,
      editable:
        material?.typeMaterial?.characteristics['height'].znach !==
        MaterialCharacterTypeEnum.permanent
    });
  }

  if (material?.typeMaterial?.characteristics['wallThickness'].znach) {
    result.push({
      name: 'Толщина стенки (ТС)',
      key: 'wallThickness',
      ez: 'мм',
      znach:
        defaultValue?.['wallThickness'] ||
        material.characteristics['wallThickness'].znach,
      editable:
        material?.typeMaterial?.characteristics['wallThickness'].znach !==
        MaterialCharacterTypeEnum.permanent
    });
  }

  if (material?.typeMaterial?.characteristics['outsideDiameter'].znach) {
    result.push({
      name: 'Диаметр (НД)',
      key: 'outsideDiameter',
      ez: 'мм',
      znach:
        defaultValue?.['outsideDiameter'] ||
        material.characteristics['outsideDiameter'].znach,
      editable:
        material?.typeMaterial?.characteristics['outsideDiameter'].znach !==
        MaterialCharacterTypeEnum.permanent
    });
  }

  if (material?.typeMaterial?.characteristics['thickness'].znach) {
    result.push({
      name: 'Толщина (Т)',
      key: 'thickness',
      ez: 'мм',
      znach:
        defaultValue?.['thickness'] ||
        material.characteristics['thickness'].znach,
      editable:
        material?.typeMaterial?.characteristics['thickness'].znach !==
        MaterialCharacterTypeEnum.permanent
    });
  }

  if (material?.typeMaterial?.characteristics['areaCrossSectional'].znach) {
    result.push({
      name: 'Площадь сечения (ПС)',
      key: 'areaCrossSectional',
      ez: 'м.кв',
      znach:
        defaultValue?.['areaCrossSectional'] ||
        material.characteristics['areaCrossSectional'].znach,
      editable:
        material?.typeMaterial?.characteristics['areaCrossSectional'].znach !==
        MaterialCharacterTypeEnum.permanent
    });
  }

  if (material?.characteristics?.['density']?.znach) {
    result.push({
      name: 'Плотность (П)',
      key: 'density',
      ez: 'кг/м.куб',
      znach: material?.characteristics['density'].znach,
      editable: false
    });
  }

  result.push({
    name: 'Расчетная масса заготовки',
    ez: 'кг',
    key: 'mass',
    znach: defaultValue?.['mass'] || 0,
    editable: false
  });

  result.push({
    name: 'Отходы',
    key: 'trash',
    ez: 'кг',
    znach: defaultValue?.['trash'] || 0,
    editable: false
  });

  return result;
};
