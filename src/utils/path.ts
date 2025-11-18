const PATH_TO_SERVER =
  import.meta.env.PROD && import.meta.env.VITE_IS_SERVER === 'true'
    ? `${window.location.protocol}//${window.location.hostname}/`
    : `${import.meta.env.VITE_PATH_TO_SERVER}/`;

const PATH_TO_SOCKET = `${import.meta.env.VITE_PATH_TO_SOCKET}/`;
const PATH_TO_FILE_CDN = `${window.location.origin}/api/documents/cdn/`;
const PATH_TO_SOLIDWORKS = `${import.meta.env.VITE_PATH_TO_SOLIDWORKS}`;
const TYPESENSE_API_KEY = import.meta.env.VITE_TYPESENSE_API_KEY;
const TYPESENSE_TIMEOUT_SECONDS = import.meta.env
  .VITE_TYPESENSE_TIMEOUT_SECONDS;
const TYPESENSE_URL = import.meta.env.VITE_TYPESENSE_URL;

console.debug('import.meta.env.PROD: ', import.meta.env.PROD);
console.debug('PATH_TO_SERVER: ', PATH_TO_SERVER);
console.debug('PATH_TO_SOCKET: ', PATH_TO_SOCKET);
console.debug('PATH_TO_FILE_CDN: ', PATH_TO_FILE_CDN);
console.debug('PATH_TO_SOLIDWORKS', PATH_TO_SOLIDWORKS);
console.debug('TYPESENSE_API_KEY', TYPESENSE_API_KEY);
console.debug('TYPESENSE_TIMEOUT_SECONDS', TYPESENSE_TIMEOUT_SECONDS);
console.debug('TYPESENSE_URL', TYPESENSE_URL);
console.debug('import.meta.env.VITE_IS_SERVER', import.meta.env.VITE_IS_SERVER);


export {
  PATH_TO_SOCKET,
  PATH_TO_FILE_CDN,
  PATH_TO_SOLIDWORKS,
  TYPESENSE_API_KEY,
  TYPESENSE_TIMEOUT_SECONDS,
  TYPESENSE_URL
};

export default PATH_TO_SERVER;
