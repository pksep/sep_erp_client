import { showMessage } from '@/utils/';
import PATH_TO_SERVER from '@/utils/path';
import { decompressJson } from '@sep-erp-server/zod-shared';

export interface IReqOptions extends RequestInit {
  query?: any;
}

function getAuthHeader() {
  let auth = null;
  if (localStorage.getItem('auth'))
    auth = JSON.parse(localStorage.getItem('auth'));
  if (import.meta.env.DEV && (!auth || !auth?.token))
    console.error('User not Authorized: ', auth);

  const authHeader = {
    Authorization: `Bearer ${auth?.token}`,
    'user-id': `${auth?.id}`
  };

  return authHeader;
}

window.REQUEST_STATE = [];
export default async function Req(path: string, options: IReqOptions = {}) {
  const authHeader = getAuthHeader();

  options.headers = options.headers
    ? new Headers({
        ...options.headers,
        ...authHeader
      })
    : new Headers(authHeader);

  if (options.query) {
    path = `${path}?` + new URLSearchParams(options.query).toString();
    delete options.query;
  }

  const newRequest = fetch(`${PATH_TO_SERVER}${path}`, options);

  newRequest.catch((err: Error) => {
    if (err.name !== 'AbortError') {
      showMessage('', 'Произошла ошибка при получении данных', 'e');
    }
  });

  window.REQUEST_STATE.push(newRequest);
  const result = await newRequest;
  if (!result.ok && result.statusText == 'Unauthorized') {
    console.debug("!result.ok && result.statusText == 'Unauthorized'");
    localStorage.removeItem('auth');
    localStorage.removeItem('roleAssets');

    return result;
  }

  setTimeout(() => window.watchRequest(newRequest), 1000);

  return result;
}

/**
 * Возвращает обработанный, приведенный к json тип
 * @param {*} path
 * @param {*} options
 * @returns
 */
export async function Reqi(path: string, options: IReqOptions = {}) {
  const res = await Req(path, options);
  if (!res.ok) return null;

  const contentLength = res.headers.get('Content-Length');
  const guard = contentLength === '0' || !contentLength || res.status === 204;
  const encoding = res.headers.get('Content-Encoding');
  if (guard) return null;

  if (!res.bodyUsed) {
    try {
      if (encoding === 'lz-string') {
        const compressedData = await res.text();
        const decompressedData = decompressJson(compressedData);
        const parsedData = JSON.parse(decompressedData);
        return parsedData;
      }

      const result = await res.json();
      return result;
    } catch (err) {
      console.error(
        '[Reqi]: Ошибка при преобразовании ответа в JSON',
        err,
        res
      );
      return null;
    }
  }
}

window.watchRequest = request => {
  request.then(() => {
    window.REQUEST_STATE.shift();
    if (window.REQUEST_STATE.length == 0) {
      // all request load!
      const elem = new Event('watchRequest', { bubbles: true });
      document.dispatchEvent(elem);
    }
  });
};

export function ReqSse(path) {
  const eventSource = new EventSource(`${PATH_TO_SERVER}${path}`);
  return eventSource;
}
