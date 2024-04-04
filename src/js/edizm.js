/**
 * Получаем выбраную Единицу измерения из материала
 * @param {*} mat
 * @returns
 */
const getFirstUnits = mat => {
  if (!mat?.units_measurement) return 1;

  let units_type = 1;
  for (const item of mat.units_measurement) {
    if (item.used) units_type = item.units_type;
  }

  return units_type;
};

/**
 * Вернуть по id ЕИ название
 * @param {*} units_type
 * @returns
 */
function returnEzName(units_type) {
  if (!units_type) return '';

  switch (units_type) {
    case 1:
      return 'шт';
    case 2:
      return 'л';
    case 3:
      return 'кг';
    case 4:
      return 'м';
    case 5:
      return 'м.куб';
    default:
      return 'шт';
  }
}

function parsMaterialFromSpetification(materialList, listPokDet = '[]') {
  try {
    const oneMaterialList = materialList ? JSON.parse(materialList) : [];
    const twoMaterialList = listPokDet ? JSON.parse(listPokDet) : [];
    const concats = oneMaterialList.concat(twoMaterialList);

    return concats;
  } catch (err) {
    console.log(err);
  }
}

/**
 * парсит и возвращает массив материалов из детали
 * @param {*} detals[]
 * @return [{id: number}]
 */
function parsMaterialFromDetal(detals) {
  try {
    const materials = [];
    for (const detal of detals) {
      const { materialList, mat_zag } = detal;
      const parsMaterials = parsMaterialFromSpetification(materialList);

      for (const material of parsMaterials || []) {
        if (material?.mat?.id) materials.push({ id: material?.mat?.id });
      }

      if (mat_zag) materials.push({ id: mat_zag });
    }

    return materials;
  } catch (err) {
    console.log(err);
  }
}
/**
 * парсит и возвращает массив материалов из сборок и Изделий
 * @param {*} cbeds[]products[]
 * @return [{id: number}]
 */
function parsMaterialFromCbedAndProduct(objects) {
  try {
    const materials = [];
    for (const item of objects) {
      const { materialList, listPokDet } = item;
      const parsMaterials = parsMaterialFromSpetification(
        materialList,
        listPokDet
      );

      for (const material of parsMaterials || []) {
        if (material?.mat?.id) materials.push({ id: material?.mat?.id });
      }
    }

    return materials;
  } catch (err) {
    console.log(err);
  }
}

export {
  returnEzName,
  parsMaterialFromDetal,
  parsMaterialFromCbedAndProduct,
  getFirstUnits
};
