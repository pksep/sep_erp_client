const PATH_TO_SERVER =
  import.meta.env.PROD && import.meta.env.VITE_IS_SERVER === 'true'
    ? `${window.location.protocol}//${window.location.hostname}/`
    : `${import.meta.env.VITE_PATH_TO_SERVER}/`;

let pathTOFileCDN = `${import.meta.env.VITE_PATH_TO_FILE_CDN}/`;

// Если не задан жесткий путь к изображениям, то берем hostname и имя пакета
if (!import.meta.env.VITE_PATH_TO_FILE_CDN) {
  pathTOFileCDN = `${window.location.protocol}//${window.location.hostname}/${import.meta.env.VITE_MINIO_PACKET_NAME}/`;
}

const PATH_TO_SOCKET = `${import.meta.env.VITE_PATH_TO_SOCKET}/`;
const PATH_TO_FILE_CDN = pathTOFileCDN;
const PATH_TO_SOLIDWORKS = `${import.meta.env.VITE_PATH_TO_SOLIDWORKS}`;
const TYPESENSE_API_KEY = import.meta.env.VITE_TYPESENSE_API_KEY;
const TYPESENSE_TIMEOUT_SECONDS = import.meta.env
  .VITE_TYPESENSE_TIMEOUT_SECONDS;
const TYPESENSE_URL = import.meta.env.VITE_TYPESENSE_URL;
const DEFAULT_AVATAR = '/img/avatar.svg';

console.log('import.meta.env.PROD: ', import.meta.env.PROD);
console.log('PATH_TO_SERVER: ', PATH_TO_SERVER);
console.log('PATH_TO_SOCKET: ', PATH_TO_SOCKET);
console.log('PATH_TO_FILE_CDN: ', PATH_TO_FILE_CDN);
console.log('PATH_TO_SOLIDWORKS', PATH_TO_SOLIDWORKS);
console.log('TYPESENSE_API_KEY', TYPESENSE_API_KEY);
console.log('TYPESENSE_TIMEOUT_SECONDS', TYPESENSE_TIMEOUT_SECONDS);
console.log('TYPESENSE_URL', TYPESENSE_URL);
console.log('import.meta.env.VITE_IS_SERVER', import.meta.env.VITE_IS_SERVER);

export {
  PATH_TO_SOCKET,
  PATH_TO_FILE_CDN,
  PATH_TO_SOLIDWORKS,
  TYPESENSE_API_KEY,
  TYPESENSE_TIMEOUT_SECONDS,
  TYPESENSE_URL,
  DEFAULT_AVATAR
};

export default PATH_TO_SERVER;
