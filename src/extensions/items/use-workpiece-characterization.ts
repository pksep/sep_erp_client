import { ModelMaterial } from '@sep-erp-server/zod-shared';

export const useWorkpieceCharacterizationItems = (
  material: ModelMaterial,
  defaultValue
) => {
  const result = [];

  if (material.typeMaterial?.characteristics['length'].znach) {
    result.push({
      name: 'Длина (Д)',
      key: 'length',
      ez: 'мм',
      znach:
        defaultValue?.['length'] || material.characteristics['length'].znach,
      editable: !material.characteristics['length'].used
    });
  }

  if (material.typeMaterial?.characteristics['width'].znach) {
    result.push({
      name: 'Ширина (Ш)',
      key: 'width',
      ez: 'мм',
      znach: defaultValue?.['width'] || material.characteristics['width'].znach,
      editable: !material.characteristics['width'].used
    });
  }

  if (material.typeMaterial?.characteristics['height'].znach) {
    result.push({
      name: 'Высота (В)',
      key: 'height',
      ez: 'мм',
      znach:
        defaultValue?.['height'] || material.characteristics['height'].znach,
      editable: !material.characteristics['height'].used
    });
  }

  if (material.typeMaterial?.characteristics['wallThickness'].znach) {
    result.push({
      name: 'Толщина стенки (ТС)',
      key: 'wallThickness',
      ez: 'мм',
      znach:
        defaultValue?.['wallThickness'] ||
        material.characteristics['wallThickness'].znach,
      editable: !material.characteristics['wallThickness'].used
    });
  }

  if (material.typeMaterial?.characteristics['outsideDiameter'].znach) {
    result.push({
      name: 'Диаметр (НД)',
      key: 'outsideDiameter',
      ez: 'мм',
      znach:
        defaultValue?.['outsideDiameter'] ||
        material.characteristics['outsideDiameter'].znach,
      editable: !material.characteristics['outsideDiameter'].used
    });
  }

  if (material.typeMaterial?.characteristics['thickness'].znach) {
    result.push({
      name: 'Толщина (Т)',
      key: 'thickness',
      ez: 'мм',
      znach:
        defaultValue?.['thickness'] ||
        material.characteristics['thickness'].znach,
      editable: !material.characteristics['thickness'].used
    });
  }

  if (material.typeMaterial?.characteristics['areaCrossSectional'].znach) {
    result.push({
      name: 'Площадь сечения (ПС)',
      key: 'areaCrossSectional',
      ez: 'м.кв',
      znach:
        defaultValue?.['areaCrossSectional'] ||
        material.characteristics['areaCrossSectional'].znach,
      editable: !material.characteristics['areaCrossSectional'].used
    });
  }

  // if (material.typeMaterial?.characteristics['density'].znach) {
  //   result.push({
  //     name: 'Плотность (П)',
  //     key: 'density',
  //     ez: 'кг/м.куб',
  //     znach: material.characteristics['density'].znach,
  //     editable: !material.characteristics['density'].used
  //   });
  // }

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
