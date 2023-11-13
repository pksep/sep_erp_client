import { showMessage } from '@/js/';
import PATH_TO_SERVER from '@/js/path';
import { PATH_TO_SOCKET } from './path';

window.REQUEST_STATE = [];
export default async function Req(path, options = {}) {
  let auth = null;
  if (localStorage.getItem('auth')) auth = JSON.parse(localStorage.getItem('auth'));
  if (!auth || !auth?.token) console.log("User not Authorized: ", auth);

  const authHeade = {
    'Authorization': `Bearer ${auth?.token}`,
    'User_id': `${auth?.id}`,
  }

  options.headers = options.headers ? 
    new Headers({
      ...options.headers,
      ...authHeade
    }) : new Headers(authHeade);
  
  const new_request = fetch(`${PATH_TO_SERVER}${path}`, options)
    .catch(err => {
      showMessage('', 'Произошла ошибка при получении данных', 'e');
      console.log('fetch Error: ', err);
      return false;
    });

  window.REQUEST_STATE.push(new_request);
  const result = await new_request;
  if (!result.ok && result.statusText == 'Unauthorized') {
    console.log("!result.ok && result.statusText == 'Unauthorized'");
    localStorage.removeItem('auth');
    localStorage.removeItem('roleAssets');
    return false;
  }

  setTimeout(() => window.watchRequest(new_request), 1000);

  return result;
}

export async function Reqi(path, options = {}) {
  const res = await Req(path, options);
  if (!res.ok) return false;
  const result = await res.json();
  return result;
}

window.watchRequest = (request) => {
  request.then(() => {
    window.REQUEST_STATE.shift();
    if (window.REQUEST_STATE.length == 0) {
      // all request load!
      const elem = new Event('watchRequest', {bubbles: true});
      document.dispatchEvent(elem);
    }
  });
}

export function ReqWs(options = {}) {
  let url = PATH_TO_SOCKET;

  let iterable = 0;
  for (let [ key, val ] of Object.entries(options)) {
    if (iterable === 0)
      url += `?${key}=${val}`;
    else
      url += `&?${key}=${val}`;
    iterable++;
  }


  const newConnection = null;//new WebSocket(url);
  return newConnection;
}

export function ReqSse(path) {
  const eventSource = new EventSource(`${PATH_TO_SERVER}${path}`);
  return eventSource;
}