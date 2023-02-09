const PATH_TO_SERVER = `${process.env.VUE_APP_PATH_TO_SERVER}/`;
const PATH_TO_SOCKET = 'ws://localhost:3000';
const PATH_TO_FILE_CDN = `${process.env.VUE_APP_PATH_TO_FILE_CDN}/`;
const PATHS_IS_DEV_SERVER = process.env.VUE_APP_IS_PROD;

console.log("PATH_TO_SERVER: ", PATH_TO_SERVER);
console.log("PATH_TO_FILE_CDN: ", PATH_TO_FILE_CDN);

export {
	PATH_TO_SOCKET,
	PATH_TO_FILE_CDN,
	PATHS_IS_DEV_SERVER
}

export default PATH_TO_SERVER;