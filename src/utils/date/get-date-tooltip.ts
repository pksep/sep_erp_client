/**
 * Возвращает текст ошибки из массива соответствий [условие ошибки, текст ошибки]
 * @param items
 * @returns
 */
const getDateTooltip = (
  items: [calle: string | boolean, tooltip: string][]
): string => {
  let result = '';
  let idx = 0;
  for (const [calle, tooltip] of items) {
    if (calle !== false && calle !== '' && calle != null) {
      if (idx === 0) {
        result = tooltip;
      } else {
        result += `. ${tooltip}`;
      }
    }

    idx++;
  }
  return result;
};

export default getDateTooltip;
