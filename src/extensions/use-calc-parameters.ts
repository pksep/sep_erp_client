const defaultParametrsNames = {
  preTime:
    'Норма времени подготовительная (учитывается только один раз при изготовлении партии)',
  helperTime: 'Норма времени вспомогательная',
  mainTime: 'Норма времени на сборку'
};

export const useCalcParameters = (parametrs, operations): any => {
  let newPreTime = 0;
  let newHelperTime = 0;
  let newMainTime = 0;
  if (operations.length)
    operations.forEach(op => {
      newPreTime += Number(op.preTime);
      newHelperTime += Number(op.helperTime);
      newMainTime += Number(op.mainTime);
    });

  parametrs.preTime.znach = newPreTime;
  parametrs.helperTime.znach = newHelperTime;
  parametrs.mainTime.znach = newMainTime;

  const newParametrs = {};
  for (const key of Object.keys(parametrs)) {
    const znach = parametrs[key].znach
      ? parseFloat((parametrs[key].znach / 60).toFixed(2))
      : 0;

    newParametrs[key] = {
      ...parametrs[key],
      znach,
      realZnach: parametrs[key].znach,
      name: defaultParametrsNames[key]
    };
  }

  return newParametrs;
};
