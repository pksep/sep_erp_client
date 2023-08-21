// Парсит каждую ЕИ в материале
const getKolvoMaterial = (mat) => {
	const arr_ez = [];
	try {
		const pars_mat_kol = JSON.parse(mat.kolvo); // Выбранные ЕИ у Материала
		let pars_ez_kol = null;
		if (mat.ez_kolvo) pars_ez_kol = JSON.parse(mat.ez_kolvo); // Данные о количестве материала для определенной ЕИ

		if (pars_mat_kol.c1)
			if (pars_ez_kol) arr_ez.push({...returnObjectPos(pars_ez_kol, 0, 'шт')});
				else 	arr_ez.push({ez: 'шт', ...mat});

		if (pars_mat_kol.c2) 
			if (pars_ez_kol)	arr_ez.push({...returnObjectPos(pars_ez_kol, 1, 'л')});
				else arr_ez.push({ez: 'л', ...mat});

		if (pars_mat_kol.c3)
			if (pars_ez_kol)	arr_ez.push({...returnObjectPos(pars_ez_kol, 2, 'кг')});
				else	arr_ez.push({ez: 'кг', ...mat});

		if (pars_mat_kol.c4)
			if (pars_ez_kol)	arr_ez.push({...returnObjectPos(pars_ez_kol, 3, 'м')});
				else	arr_ez.push({ez: 'м', ...mat});

		if (pars_mat_kol.c5)
			if (pars_ez_kol)	arr_ez.push({...returnObjectPos(pars_ez_kol, 4, 'м.куб')});
				else	arr_ez.push({ez: 'м.куб', ...mat});

		if(arr_ez.length == 0) arr_ez.push({ez: 'шт',...mat});
		return arr_ez;
	} catch (e) {console.error(e)}
}

/**
 * Получаем выбраную Единицу измерения из материала
 * @param {*} mat 
 * @returns 
 */
const getFirstUnits = (mat) => {
	if (!mat?.units_measurement) return 1;

	let units_type = 1;
	for (const item of mat.units_measurement) {
		if (item.used) units_type = item.units_type;
	}

	return units_type;
}

// Возвращает  объект для каждой ЕИ
const returnObjectPos = (obj, poz, ez) => {
	return {
		ez,
		material_kolvo: Object.values(obj)[poz].material_kolvo,
		shipments_kolvo: Object.values(obj)[poz].shipments_kolvo,
		min_remaining: Object.values(obj)[poz].min_remaining,
		deliveries_kolvo: Object.values(obj)[poz].deliveries_kolvo,
		price: Object.values(obj)[poz].price,
		poz
	}
}
/**
 * Возврашает html код в span для каждой ЕИ
 * @param {*} kol 
 * @returns String
 */
function returnSpanEz(kol) {
	if (!kol) return null;
	try {
		const pars_json = JSON.parse(kol);
		if (!pars_json) return null;
		let str = '<span> шт </span>';
		if (pars_json.c1) str = '<span> шт </span>';
		if (pars_json.c2) str = str + '<span> л </span>';
		if (pars_json.c3) str = str + '<span> кг </span>';
		if (pars_json.c4) str = str + '<span> м </span>';
		if (pars_json.c5) str = str + '<span> м.куб </span>';

		return str;
	} catch (e) {
		console.error(e);
		return null;
	}
}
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
			return 'шт'
	}
}

function parsMaterialFromSpetification(materialList, listPokDet = "[]") {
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
				if (material?.mat?.id) materials.push({id: material?.mat?.id});
			}

			if (mat_zag) materials.push({id: mat_zag});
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
			const parsMaterials = parsMaterialFromSpetification(materialList, listPokDet);

			for (const material of parsMaterials || []) {
				if (material?.mat?.id) materials.push({id: material?.mat?.id});
			}
		}

		return materials;
	} catch (err) {
		console.log(err);
	} 
}

export {
	getKolvoMaterial,
	returnSpanEz,
	returnEzName,
	parsMaterialFromDetal,
	parsMaterialFromCbedAndProduct,
	getFirstUnits
}
