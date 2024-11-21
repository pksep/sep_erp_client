import { showMessage } from '@/utils/';
import PATH_TO_SERVER from '@/utils/path';

export interface IReqOptions extends RequestInit {
  query?: any;
}

function getAuthHeader() {
  let auth = null;
  if (localStorage.getItem('auth'))
    auth = JSON.parse(localStorage.getItem('auth'));
  if (!auth || !auth?.token) console.log('User not Authorized: ', auth);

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

  const new_request = fetch(`${PATH_TO_SERVER}${path}`, options);

  new_request.catch((err: Error) => {
    if (err.name !== 'AbortError') {
      showMessage('', 'Произошла ошибка при получении данных', 'e');
    }
    console.log('fetch Error: ', err);
  });

  window.REQUEST_STATE.push(new_request);
  const result = await new_request;
  if (!result.ok && result.statusText == 'Unauthorized') {
    console.log("!result.ok && result.statusText == 'Unauthorized'");
    localStorage.removeItem('auth');
    localStorage.removeItem('roleAssets');

    return result;
  }

  setTimeout(() => window.watchRequest(new_request), 1000);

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

  if (guard) return null;

  if (!res.bodyUsed) {
    try {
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
