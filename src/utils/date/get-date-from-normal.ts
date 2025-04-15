const getDateFromNormal = (value: string): Date => {
  const [day, month, year] = value.split('.');

  return new Date(Date.UTC(+year, +month - 1, +day));
};
export default getDateFromNormal;
