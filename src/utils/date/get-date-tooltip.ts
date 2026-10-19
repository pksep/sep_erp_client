/**
 * Возвращает текст ошибки из массива соответствий [условие ошибки, текст ошибки]
 * @param items
 * @returns
 */
const getDateTooltip = (
  items: [calle: string | boolean, tooltip: string][]
): string => {
  // false и пустой CSS-класс означают отсутствие соответствующей ошибки.
  const messages = items
    .filter(([condition]) => Boolean(condition))
    .map(([, tooltip]) => tooltip);

  // Разделители добавляются только между действительно активными причинами.
  return messages.join('. ');
};

export default getDateTooltip;
