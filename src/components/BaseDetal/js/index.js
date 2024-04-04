/**
 * Получаем материал и парсим параметры
 * @param {*} m
 * 1. Получить переменные поля если они есть для отображения
 * 2. Отобразить поля в хараетеристики (доп поле)
 */
const calcParams = (
  {
    outsideDiameter: oD,
    length: lengt,
    areaCrossSectional: aCS,
    width,
    height,
    wallThickness,
    thickness,
    density
  },
  ctx
) => {
  ctx.workpiece_characterization.dxl.d = oD.znach;
  ctx.workpiece_characterization.dxl.l = lengt.znach;
  //  Чтобы узнать   нужно ПЛОТНОСТЬ * (ПЛОЩАДЬ СЕЧЕНИЯ * ДЛИНУ)
  ctx.density = density.znach;
  if (aCS.znach) {
    ctx.workpiece_characterization.mass =
      density.znach * (aCS.znach * lengt.znach) || 0;
  }
  ctx.workpiece_characterization.trash =
    ctx.characteristic[0].znach - ctx.workpiece_characterization.mass;

  ctx.workpiece_characterization.outsideDiameter = oD.znach ? oD.znach : 0;
  ctx.workpiece_characterization['length'] = lengt.znach ? lengt.znach : 0;
  ctx.workpiece_characterization.areaCrossSectional = aCS.znach ? aCS.znach : 0;
  ctx.workpiece_characterization.width = width.znach ? width.znach : 0;
  ctx.workpiece_characterization.height = height.znach ? height.znach : 0;
  ctx.workpiece_characterization.wallThickness = wallThickness.znach
    ? wallThickness.znach
    : 0;
  ctx.workpiece_characterization.thickness = thickness.znach
    ? thickness.znach
    : 0;
};

export { calcParams };
