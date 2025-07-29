import { moreMinusNum } from '@sep-erp-server/zod-shared';

/**
 * Получаем материал и парсим параметры
 * @param {*} m
 * 1. Получить переменные поля если они есть для отображения
 * 2. Отобразить поля в хараетеристики (доп поле)
 */
const calculateHaracteristics = (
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
): void => {
  ctx.workpiece_characterization.dxl.d = oD?.znach;
  ctx.workpiece_characterization.dxl.l = lengt?.znach;
  //  Чтобы узнать массу нужно ПЛОТНОСТЬ * (ПЛОЩАДЬ СЕЧЕНИЯ * ДЛИНУ)
  ctx.workpiece_characterization.density = density?.znach;
  if (aCS?.znach) {
    const mass = density?.znach * (aCS?.znach * lengt?.znach);
    ctx.workpiece_characterization.mass = mass || 0;
  }
  const trash = Number(
    (
      ctx.workpiece_characterization.mass -
      (Number(ctx.characteristic[0]?.znach) || 0)
    ).toFixed(3)
  );

  ctx.workpiece_characterization.trash = moreMinusNum(trash) || 0;

  ctx.workpiece_characterization.outsideDiameter = oD?.znach ? oD?.znach : 0;
  ctx.workpiece_characterization['length'] = lengt?.znach ? lengt?.znach : 0;
  ctx.workpiece_characterization.areaCrossSectional = aCS?.znach
    ? aCS?.znach
    : 0;
  ctx.workpiece_characterization.width = width?.znach ? width?.znach : 0;
  ctx.workpiece_characterization.height = height?.znach ? height?.znach : 0;
  ctx.workpiece_characterization.wallThickness = wallThickness?.znach
    ? wallThickness?.znach
    : 0;
  ctx.workpiece_characterization.thickness = thickness?.znach
    ? thickness?.znach
    : 0;
};

export { calculateHaracteristics };
