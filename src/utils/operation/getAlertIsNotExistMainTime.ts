const getAlertIsNotExistMainTime = (
  operaions: { mainTime: number }[]
): boolean => {
  return operaions.some(op => !op?.mainTime);
};

export default getAlertIsNotExistMainTime;
