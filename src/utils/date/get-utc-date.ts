const getUTCDate = (date: Date): Date => {
  const dateObject = {
    year: date.getFullYear(),
    month: date.getMonth(),
    day: date.getDate()
  };
  return new Date(Date.UTC(dateObject.year, dateObject.month, dateObject.day));
};

export default getUTCDate;
