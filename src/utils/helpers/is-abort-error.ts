/**
 * Проверяет, что неизвестная ошибка является штатной отменой запроса.
 * @param error Неизвестное значение, полученное в блоке catch.
 */
const isAbortError = (error: unknown): error is Error => {
  // Сначала проверяем стандартный тип ошибки, чтобы безопасно обратиться к name.
  if (!(error instanceof Error)) return false;

  // Fetch использует имя AbortError для запросов, отмененных через AbortController.
  return error.name === 'AbortError';
};

export { isAbortError };
