export const useCalcParameters = (parametrs, tp): any => {
  tp.map(op => {
    parametrs[0].znach = Number(parametrs[0].znach) + Number(op.preTime);
    parametrs[1].znach = Number(parametrs[1].znach) + Number(op.helperTime);
    parametrs[2].znach = Number(parametrs[2].znach) + Number(op.mainTime);
  });

  parametrs.map(p => {
    p.znach = parseFloat((p.znach / 60).toFixed(2));
  });

  return parametrs;
};
