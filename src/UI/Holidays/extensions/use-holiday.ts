import { HolidayTypesEnum } from '../enums/enums';

const useHoliday = (): HolidayTypesEnum | null => {
  const date = new Date();
  const monthNumber = date.getMonth();
  console.log(monthNumber);

  // если январь или декабрь
  if (monthNumber === 0 || monthNumber === 11) {
    return HolidayTypesEnum.newYear;
  }

  return null;
};

export default useHoliday;
