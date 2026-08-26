/**
 * Проверяет, что неизвестная ошибка является штатной отменой запроса.
 * @param error Неизвестное значение, полученное в блоке catch.
 */
const isTypeError = (error: unknown): error is TypeError => {
  // Сначала проверяем стандартный тип ошибки, чтобы безопасно обратиться к name.
  if (!(error instanceof TypeError)) return false;

  // Fetch использует имя TypeError .
  return error.name === 'TypeError';
};

export default isTypeError;
