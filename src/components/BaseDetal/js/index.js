import { padStart, padEnd, isNaN } from 'lodash';
// 1. Переменные значения - когда не показывабтся в материале, показываются при добавлении к детиле.
// 2. Постоянно значение - когда показываем в материале и не можем поменять в детале.

/**
 * Получаем материал и парсим параметры 
 * @param {*} m
 * 1. Получить переменные поля если они есть для отображения 
 * 2. Отобразить поля в хараетеристики (доп поле) 
 */

const characteristics =  {
	density: {
		used: false, edizmId: 9, znach: 0, shortName: 'kg/m3'
	},
	length: {
		used: false, edizmId: 6, znach: 0, shortName: 'mm' 
	},
	width: {
		used: false, edizmId: 6, znach: 0, shortName: 'mm' 
	},
	height: {
		used: false, edizmId: 6, znach: 0, shortName: 'mm' 
	},
	wallThickness: {
		used: false, edizmId: 6, znach: 0, shortName: 'mm' 
	},
	outsideDiameter: {
		used: false, edizmId: 6, znach: 0, shortName: 'mm' 
	},
	thickness: {
		used: false, edizmId: 6, znach: 0, shortName: 'mm' 
	},
	areaCrossSectional: {
		used: false, edizmId: 8, znach: 0, shortName: 'm2'
	}
}
const calcParams = (typeMaterial, ctx) => {
	if (typeMaterial) return false
	
	let oD = typeMaterial.characteristics.outsideDiameter; // Наружный диаметр
	let lengt = typeMaterial.characteristics.outsideDiameter['length']; // Длина
	let aCS = typeMaterial.characteristics.areaCrossSectional //  Площадь сечения 
	let density = typeMaterial.characteristics.density;
	
	// if (oD) {
	// 	oD = JSON.parse(oD);
	// 	if (!m.material.outsideDiametr || !oD?.znach) 
	// 		ctx.obj.DxL = null;
	// 	else ctx.obj.DxL = padStart('x', oD.znach.length + 1, oD.znach);
	// } else {
	// 	if (m.material?.outsideDiametr && (JSON.parse(m.material.outsideDiametr)?.znach == 'variable'))
	// 		ctx.obj.DxL = padStart('x', oD?.znach?.length + 1 || 1, oD?.znach || 0);
	// 	else ctx.obj.DxL = null;
	// }
	// if(lengt && ctx.obj.DxL) {
	// 	lengt = JSON.parse(lengt)
	// 	if(m.material.length) 
	// 		ctx.obj.DxL = padEnd(ctx.obj.DxL, ctx.obj.DxL.length + lengt.znach.length, lengt.znach)
	// }
	// //  Чтобы узнать Массу нужно ПЛОТНОСТЬ * (ПЛОЩАДЬ СЕЧЕНИЯ * ДЛИНУ)
	// if (aCS && ctx.obj.DxL) {
	// 	aCS = JSON.parse(aCS);
	// 	if(m.material.areaCrossSectional) {
	// 		const dxl = ctx.obj.DxL.split('x')
	// 		if (dxl.length == 2 && Number(dxl[1])) {
	// 			if (isNaN(Number(aCS.znach))) 
	// 				ctx.obj.massZag = floatParse(aCS.znach) 
	// 				else ctx.obj.massZag = aCS.znach 
	// 			ctx.inputMassZag = ctx.obj.massZag
	// 			if (Number(dxl[1]) * Number(ctx.obj.massZag))
	// 				ctx.obj.massZag = Number(dxl[1]) * Number(ctx.obj.massZag)
	// 				else ctx.obj.massZag = 0
	// 		} else {
	// 			if (isNaN(Number(aCS.znach))) 
	// 				ctx.obj.massZag = floatParse(aCS.znach);
	// 			else
	// 				ctx.obj.massZag = aCS.znach 
	// 			ctx.inputMassZag = ctx.obj.massZag
	// 		}
	// 		ctx.obj.trash = ctx.obj.characteristic[0].znach - ctx.obj.massZag
	// 	}
	// }
	// if (density) {
	// 	try {
	// 		density = JSON.parse(density);
	// 		ctx.density = density.znach;
	// 	} catch(e) { console.error(e); }
	// }
}

function floatParse(n) {
	return parseFloat(n.replace(",", "."));
}

/**
 * После выбора материала 
 * Парсим тип, если значения переменные - делаем их редактируемыми
 * @param {material} m 
 * @param {this} ctx 
 * @returns 
 */
const parseVariableFold = (material, ctx) => {
	console.log("parseVariableFold: ", material);
	
	const tmCharacteristics = material?.material?.characteristics;
	const materialCharacteristics = material?.characteristics;
	if (!tmCharacteristics || !materialCharacteristics) return;
	console.log(tmCharacteristics, materialCharacteristics)

	for (const [key, value] in Object.entries(tmCharacteristics)) {
		const item = tmCharacteristics[key];
		if (item?.znach === 'variable') {
			ctx.obj.lengt = 0;
			continue;
		}

		ctx.obj.workpiece_characterization[value].znach = Number(materialCharacteristics[value].znach);		
	}
}

const changeHaracteristic = (val, inx, ctx) =>  {
	switch (inx) {
		case "diametr":
			ctx.obj['diametr'] = val;
			break;
		case "lengt":
			ctx.obj['lengt'] = val;
			break;
		case "height":
			ctx.obj['height'] = val;
			break;
		case "thickness":
			ctx.obj['thickness'] = val;
			break;
			case "wallThickness":
				ctx.obj['wallThickness'] = val;
			break;
		case "width":
			ctx.obj['width'] = val;
			break;
		case "areaCS":
			ctx.obj['areaCS'] = val;
			break;
		case "massZag":
			ctx.obj['massZag'] = val;
			break;
		case "trash":
			ctx.obj['trash'] = val;
			break;
	}
}

export {
	calcParams,
	changeHaracteristic,
	parseVariableFold
}