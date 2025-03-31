const getDateFromNormal = (value: string): Date => {
  const [day, month, year] = value.split('.');

  return new Date(+year, +month - 1, +day);
};
export default getDateFromNormal;
