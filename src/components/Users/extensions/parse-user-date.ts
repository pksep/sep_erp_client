const YEAR_FIRST_DATE =
  /^(\d{4})([-./])(\d{1,2})\2(\d{1,2})(?:T\d{2}:\d{2}(?::\d{2}(?:\.\d+)?)?(?:Z|[+-]\d{2}:?\d{2})?)?$/;
const YEAR_LAST_DATE = /^(\d{1,2})([-./])(\d{1,2})\2(\d{1,4})$/;

/** Создаёт дату в локальном календаре и отсекает несуществующие дни. */
const createLocalDate = (
  year: number,
  month: number,
  day: number
): Date | null => {
  // setFullYear сохраняет год как задано, в том числе для годов меньше 100.
  const date = new Date(0);
  date.setHours(0, 0, 0, 0);
  date.setFullYear(year, month - 1, day);

  return date.getFullYear() === year &&
    date.getMonth() === month - 1 &&
    date.getDate() === day
    ? date
    : null;
};

/** Читает календарный день в формате профиля или в ранее сохранённом формате. */
export const parseUserDate = (value?: string | null): Date | null => {
  if (!value) return null;

  // Для ISO-строк берём день из самой строки, независимо от смещения времени.
  const text = value.trim();
  const yearFirst = YEAR_FIRST_DATE.exec(text);

  if (yearFirst) {
    const [, year, , month, day] = yearFirst;

    return createLocalDate(Number(year), Number(month), Number(day));
  }

  const yearLast = YEAR_LAST_DATE.exec(text);
  if (!yearLast) return null;

  const [, first, separator, second, year] = yearLast;

  // Для неоднозначных дат со слешем или дефисом сохраняем порядок месяц/день.
  const monthFirst = separator !== '.' && Number(first) <= 12;
  const [day, month] = monthFirst ? [second, first] : [first, second];

  return createLocalDate(Number(year), Number(month), Number(day));
};
