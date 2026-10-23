import { getFileReadBaseUrl } from './file-url';

const PATH_TO_SERVER =
  import.meta.env.PROD && import.meta.env.VITE_IS_SERVER === 'true'
    ? `${window.location.protocol}//${window.location.hostname}/`
    : `${import.meta.env.VITE_PATH_TO_SERVER}/`;

// В env адрес может уже оканчиваться на слеш; добавляем ровно один разделитель.
let pathTOFileCDN = `${import.meta.env.VITE_PATH_TO_FILE_CDN?.replace(/\/+$/, '')}/`;

// Если не задан жесткий путь к изображениям, то берем hostname и имя пакета
if (!import.meta.env.VITE_PATH_TO_FILE_CDN) {
  pathTOFileCDN = `${window.location.protocol}//${window.location.hostname}/${import.meta.env.VITE_MINIO_PACKET_NAME?.replace(/\/+$/, '')}/`;
}

const PATH_TO_SOCKET = `${import.meta.env.VITE_PATH_TO_SOCKET}/`;
const PATH_TO_FILE_STORAGE = new URL(pathTOFileCDN, window.location.href).href;
// Чтение приватных файлов требует ERP-cookie, а не публичного доступа к MinIO.
const PATH_TO_FILE_CDN = getFileReadBaseUrl(
  PATH_TO_FILE_STORAGE,
  new URL(PATH_TO_SERVER, window.location.href).href
);
const TYPESENSE_API_KEY = import.meta.env.VITE_TYPESENSE_API_KEY;
const TYPESENSE_TIMEOUT_SECONDS = import.meta.env
  .VITE_TYPESENSE_TIMEOUT_SECONDS;
const TYPESENSE_URL = import.meta.env.VITE_TYPESENSE_URL;
const DEFAULT_AVATAR = '/img/avatar.svg';
const DEFAULT_AVATAR_DARK = '/img/avatar-dark.svg';

console.log('import.meta.env.PROD: ', import.meta.env.PROD);
console.log('PATH_TO_SERVER: ', PATH_TO_SERVER);
console.log('PATH_TO_SOCKET: ', PATH_TO_SOCKET);
console.log('PATH_TO_FILE_CDN: ', PATH_TO_FILE_CDN);
console.log('TYPESENSE_API_KEY', TYPESENSE_API_KEY);
console.log('TYPESENSE_TIMEOUT_SECONDS', TYPESENSE_TIMEOUT_SECONDS);
console.log('TYPESENSE_URL', TYPESENSE_URL);
console.log('import.meta.env.VITE_IS_SERVER', import.meta.env.VITE_IS_SERVER);

export {
  PATH_TO_SOCKET,
  PATH_TO_FILE_CDN,
  PATH_TO_FILE_STORAGE,
  TYPESENSE_API_KEY,
  TYPESENSE_TIMEOUT_SECONDS,
  TYPESENSE_URL,
  DEFAULT_AVATAR,
  DEFAULT_AVATAR_DARK
};

export default PATH_TO_SERVER;
