const PATH_TO_SERVER = `${process.env.VUE_APP_PATH_TO_SERVER}/`;
const PATH_TO_SOCKET = `${process.env.VUE_APP_PATH_TO_SOCKET}/`;
const PATH_TO_FILE_CDN = `${process.env.VUE_APP_PATH_TO_FILE_CDN}/`;

console.log('PATH_TO_SERVER: ', PATH_TO_SERVER);
console.log('PATH_TO_SOCKET: ', PATH_TO_SOCKET);
console.log('PATH_TO_FILE_CDN: ', PATH_TO_FILE_CDN);

export { PATH_TO_SOCKET, PATH_TO_FILE_CDN };

export default PATH_TO_SERVER;
