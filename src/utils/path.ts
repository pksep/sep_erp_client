const PATH_TO_SERVER = import.meta.env.PROD
  ? `${window.location.protocol}//${window.location.hostname}/`
  : `${import.meta.env.VITE_PATH_TO_SERVER}/`;

const PATH_TO_SOCKET = `${import.meta.env.VITE_PATH_TO_SOCKET}/`;
const PATH_TO_FILE_CDN = import.meta.env.PROD
  ? `${window.location.protocol}//${window.location.hostname}/`
  : `${import.meta.env.VITE_PATH_TO_FILE_CDN}/`;
const PATH_TO_SOLIDWORKS = `${import.meta.env.VITE_PATH_TO_SOLIDWORKS}`;

console.log('import.meta.env.PROD: ', import.meta.env.PROD);
console.log('PATH_TO_SERVER: ', PATH_TO_SERVER);
console.log('PATH_TO_SOCKET: ', PATH_TO_SOCKET);
console.log('PATH_TO_FILE_CDN: ', PATH_TO_FILE_CDN);
console.log('PATH_TO_SOLIDWORKS', PATH_TO_SOLIDWORKS);

export { PATH_TO_SOCKET, PATH_TO_FILE_CDN, PATH_TO_SOLIDWORKS };

export default PATH_TO_SERVER;
