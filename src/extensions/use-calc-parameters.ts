const defaultParametrsNames = {
  preTime:
    'Норма времени подготовительная (учитывается только один раз при изготовлении партии)',
  helperTime: 'Норма времени вспомогательная',
  mainTime: 'Норма времени на сборку'
};

export const useCalcParameters = (parametrs, operations): any => {
  if (operations.length)
    operations.forEach(op => {
      parametrs.preTime.znach =
        Number(parametrs.preTime.znach) + Number(op.preTime);
      parametrs.helperTime.znach =
        Number(parametrs.helperTime.znach) + Number(op.helperTime);
      parametrs.mainTime.znach =
        Number(parametrs.mainTime.znach) + Number(op.mainTime);
    });

  Object.keys(parametrs).forEach(key => {
    parametrs[key] = {
      znach: parametrs[key].znach
        ? parseFloat((parametrs[key].znach / 60).toFixed(2))
        : 0,
      name: defaultParametrsNames[key],
      ...parametrs[key]
    };
  });

  return parametrs;
};
