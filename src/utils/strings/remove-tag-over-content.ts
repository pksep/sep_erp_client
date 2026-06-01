const HTML_TAG_REGEXP = /<[^>]*>/g;

/**
 * Удаляет HTML-теги из строки и возвращает только текстовое содержимое.
 *
 * @param value HTML-строка с возможными тегами внутри текста.
 * @returns Строка без HTML-тегов.
 */
export const removeTagOverContent = (value: string): string => {
  // Если DOM недоступен, удаляем теги регулярным выражением как запасной вариант.
  if (typeof document === 'undefined') {
    return value.replace(HTML_TAG_REGEXP, '');
  }

  // Создаем template, чтобы браузерный парсер корректно разобрал HTML-строку.
  const template = document.createElement('template');

  // Передаем строку в HTML-парсер без вставки разметки в реальный DOM.
  template.innerHTML = value;

  // Возвращаем только текстовое содержимое, сохраняя текст внутри удаленных тегов.
  return template.content.textContent ?? '';
};
