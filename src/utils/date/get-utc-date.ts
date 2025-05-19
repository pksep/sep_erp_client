const getUTCDate = (
  date: Date,
  config: { isTime?: boolean } = { isTime: false }
): Date => {
  const dateObject = {
    year: date.getFullYear(),
    month: date.getMonth(),
    day: date.getDate()
  };
  if (config?.isTime) {
    const nowDate = new Date();
    return new Date(
      Date.UTC(
        dateObject.year,
        dateObject.month,
        dateObject.day,
        nowDate.getHours(),
        nowDate.getMinutes(),
        nowDate.getSeconds()
      )
    );
  }
  return new Date(Date.UTC(dateObject.year, dateObject.month, dateObject.day));
};

export default getUTCDate;
