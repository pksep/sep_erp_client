import { API_ERROR_MESSAGES } from '@/utils/constants/api-error-messages';

/** Возвращает типовой текст для HTTP-ошибки либо неизвестного результата записи. */
export const getApiErrorMessage = (status: number, method = ''): string => {
  // Клиент должен работать и с ответами прокси, где нет JSON и кода ошибки.
  switch (status) {
    case 400:
    case 422:
      return API_ERROR_MESSAGES.VALIDATION_ERROR;
    case 401:
      return API_ERROR_MESSAGES.SESSION_EXPIRED;
    case 403:
      return API_ERROR_MESSAGES.PERMISSION_DENIED;
    case 404:
    case 410:
      return API_ERROR_MESSAGES.NOT_FOUND;
    case 409:
      return API_ERROR_MESSAGES.CONFLICT;
    case 429:
      return API_ERROR_MESSAGES.TOO_MANY_REQUESTS;
    case 503:
      return API_ERROR_MESSAGES.SERVICE_UNAVAILABLE;
    default:
      // Потеря ответа после POST не доказывает, что данные не сохранены.
      if (['POST', 'PUT', 'PATCH', 'DELETE'].includes(method.toUpperCase())) {
        return API_ERROR_MESSAGES.SAVE_RESULT_UNKNOWN;
      }
      if (status === 0) return API_ERROR_MESSAGES.NETWORK_ERROR;
      if (['GET', 'HEAD', 'OPTIONS'].includes(method.toUpperCase())) {
        return API_ERROR_MESSAGES.LOAD_FAILED;
      }

      return API_ERROR_MESSAGES.INTERNAL_ERROR;
  }
};

/** Сохраняет конкретные бизнес-ошибки старого API, исключая технические обёртки. */
const isBusinessErrorMessage = (message: unknown): message is string => {
  // Массивы валидации и объекты не сериализуются в текст уведомления.
  if (
    typeof message !== 'string' ||
    !/[А-Яа-яЁё]/.test(message) ||
    message.length > 1000
  ) {
    return false;
  }

  return !/sequelize|postgres|sqlstate|\bSQL\b|\b(?:SELECT|INSERT INTO|UPDATE .+ SET|DELETE FROM)\b|transaction.*(?:commit|rollback|rolled back)|(?:Type|Reference|Syntax|Range|Database|Connection|Validation)Error|cannot read (?:properties|property)|is not (?:a function|defined)|\bE(?:CONN\w*|TIMEDOUT|HOSTUNREACH|PIPE|NOTFOUND)\b|violates .*constraint|duplicate key|syntax error|relation .+ does not exist|column .+ does not exist|\n\s*at\s|<!doctype|<html|bad request|^forbidden$|^not found$|internal server error|^validation failed$/i.test(
    message
  );
};

/** Выбирает безопасный текст из ответа, не передавая message системной ошибки. */
export const getSafeApiErrorMessage = (
  status: number,
  method: string,
  body: unknown
): string => {
  // Из неизвестного формата разрешены только строковые сообщения.
  const message =
    body && typeof body === 'object' && 'message' in body
      ? body.message
      : undefined;

  if (typeof message === 'string') {
    // Типовые серверные фразы разрешены и без новой версии общего пакета клиента.
    if (Object.values(API_ERROR_MESSAGES).some(value => value === message)) {
      return message;
    }

    // Сохраняем существующие бизнес-ограничения только в клиентских HTTP-ошибках.
    if (
      [400, 404, 409, 422].includes(status) &&
      isBusinessErrorMessage(message)
    ) {
      return message;
    }
  }

  return getApiErrorMessage(status, method);
};
