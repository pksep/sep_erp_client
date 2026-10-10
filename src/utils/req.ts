import { showMessage } from '@/utils/';
import PATH_TO_SERVER from '@/utils/path';
import { addFieldByCondition, decompressJson } from '@pksep/zod-shared';
import { parse } from 'content-type';
import { isAbortError } from '@/utils/helpers/is-abort-error';
import { ApiFetchError } from '@/utils/api/error-interceptor';
import {
  getApiErrorMessage,
  getSafeApiErrorMessage
} from '@/utils/api/api-error-message';

export interface IReqOptions extends RequestInit {
  query?: any;
}

window.REQUEST_STATE = [];
export default async function Req(path: string, options: IReqOptions = {}) {
  const defaultOptions: RequestInit = {
    credentials: 'include'
  };

  // Объединяем с пользовательскими настройками
  options = {
    ...defaultOptions,
    ...options
  };

  // Если есть кастомные headers, создаем Headers объект

  options.headers = new Headers({
    ...addFieldByCondition(options.headers, options.headers)
  });

  if (options.query) {
    path = `${path}?` + new URLSearchParams(options.query).toString();
    delete options.query;
  }

  const newRequest = fetch(`${PATH_TO_SERVER}${path}`, options);

  newRequest.catch((err: Error) => {
    if (!isAbortError(err)) {
      showMessage(
        '',
        err instanceof ApiFetchError
          ? err.message
          : getApiErrorMessage(0, options.method || 'GET'),
        'e'
      );
    }
  });

  window.REQUEST_STATE.push(newRequest);

  // Сохраняем задержку tracker, но освобождаем также reject, abort и ранний 401.
  /** Оставляет прежнюю задержку уведомления о завершении загрузки. */
  const scheduleCleanup = (): void => {
    setTimeout(() => window.watchRequest?.(newRequest), 1000);
  };

  void newRequest.then(scheduleCleanup, scheduleCleanup);

  const result = await newRequest;
  if (result.status === 401) {
    // Общее действие завершает активную сессию только при первом ответе 401.
    const { useAuthStore } = await import('@/stores/auth');
    const authStore = useAuthStore();

    authStore.handleUnauthorized();
    localStorage.removeItem('roleAssets');

    return result;
  }

  if (options.method === 'head' || options.method === 'HEAD') {
    if (!result.ok) return false;
    return true;
  }

  const encoding = result.headers.get('Content-Encoding');

  if (encoding === 'lz-string') {
    const compressedData = await result.text();
    const decompressedData = decompressJson(compressedData);
    const parsedData = JSON.parse(decompressedData);

    if (!result.ok) {
      // Ответ 403 уже показан общим перехватчиком отказа в доступе.
      if (result.status !== 403) {
        showMessage(
          '',
          getSafeApiErrorMessage(
            result.status,
            options.method || 'GET',
            parsedData
          ),
          'e'
        );
      }

      return;
    }

    return parsedData;
  }

  if (!result.ok) {
    // Перехватчик нормализует также сжатые и HTML-ошибки в обычный JSON.
    const errorBody = await result.json().catch(() => undefined);

    if (result.status !== 403) {
      showMessage(
        '',
        getSafeApiErrorMessage(
          result.status,
          options.method || 'GET',
          errorBody
        ),
        'e'
      );
    }

    return null;
  }

  // Получаем тип возвращаемого контента
  const type = parse(result.headers.get('Content-Type') || 'text/html');

  // Если тип json, то возвращаем json
  if (type.type === 'application/json') {
    return result.json ? await result?.json() : result;

    // возвращаем blob формат
  } else if (type.type === 'application/octet-stream') {
    return result.blob ? await result?.blob() : result;

    // Возраваем formData
  } else if (type.type === 'multipart/form-data') {
    return result.formData ? await result?.formData() : result;

    // в остальных случаях поулчаем text
  } else {
    return result.text ? await result?.text() : result;
  }
}

/**
 * Возвращает обработанный, приведенный к json тип
 * @param {*} path
 * @param {*} options
 * @returns
 */
export async function Reqi(path: string, options: IReqOptions = {}) {
  const res = await Req(path, options);
  return res ? res : null;
}

/** Освобождает конкретный завершённый запрос независимо от порядка ответов. */
window.watchRequest = (request: Promise<Response>): void => {
  /** Удаляет запись один раз, сохраняя событие завершения всех запросов. */
  const completeRequest = (): void => {
    const index = window.REQUEST_STATE.indexOf(request);
    if (index === -1) return;

    window.REQUEST_STATE.splice(index, 1);
    if (window.REQUEST_STATE.length === 0) {
      // all request load!
      const elem = new Event('watchRequest', { bubbles: true });
      document.dispatchEvent(elem);
    }
  };

  // Два обработчика не создают отклонённый Promise при неудачном fetch.
  void request.then(completeRequest, completeRequest);
};

export function ReqSse(path) {
  const eventSource = new EventSource(`${PATH_TO_SERVER}${path}`);
  return eventSource;
}
