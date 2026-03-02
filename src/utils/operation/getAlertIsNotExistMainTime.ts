const getAlertIsNotExistMainTime = (
  operaions: { mainTime: number }[]
): boolean => {
  if (!operaions?.length) return false;
  return operaions.some(op => !op?.mainTime);
};

export default getAlertIsNotExistMainTime;
