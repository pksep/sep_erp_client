import { useAuthStore } from '@/stores/auth';
import PATH_TO_SERVER, { PATH_TO_FILE_CDN } from '@/utils/path';
import { decompressJson } from '@sep-erp-server/zod-shared';
import { storeToRefs } from 'pinia';

const useFile = () => {
  const authStore = useAuthStore();

  const { getAuth } = storeToRefs(authStore);

  /**
   * Возвращает путь до файла по наменованию файла
   * @param filePath
   * @returns
   */
  const getFilePath = (filePath: string): string => {
    const token = getAuth.value?.token || '';

    let pathToCdn = PATH_TO_FILE_CDN;

    if (window.location.hostname === 'localhost')
      pathToCdn = PATH_TO_SERVER + 'api/documents/cdn/';

    // если передали полный путь, то просто возвращаем с токеном
    if (filePath.startsWith(pathToCdn)) {
      return filePath + '?jwt=' + token;
    }

    return pathToCdn + filePath + '?jwt=' + token;
  };

  /**
   * Вызывает скачивание файла
   * @param filePath
   * @returns
   */
  const downloadFile = async (filePath: string): Promise<void> => {
    if (filePath === '') {
      return;
    }

    const fullFilePath = getFilePath(filePath);

    if (fullFilePath === '') {
      return;
    }

    const response = await fetch(fullFilePath);

    if (!response.ok)
      throw new Error(`Failed to fetch file: ${response.statusText}`);

    const body = getDecompressJson(await response.text());

    const name = body.filename;

    const url = body.url;

    const responseImage = await fetch(url, {
      headers: {
        Authorization: 'Basic' + btoa('minioadmin' + ':' + 'minioadmin')
      }
    });

    if (!responseImage.ok) {
      throw new Error(`Failed to fetch image: ${responseImage.statusText}`);
    }

    const blob = await responseImage.blob();
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = name || 'downloaded-file';
    a.click();

    URL.revokeObjectURL(url); // Освобождаем память
  };

  // Возвращает путь до файла в minio
  const getLoadFile = async (
    url: string
  ): Promise<{
    url: string;
    filename: string;
  } | null> => {
    const requestUrl = getFilePath(url);

    // Получаем файл
    const response = await fetch(requestUrl, {
      headers: {
        Authorization: 'Basic' + btoa('minioadmin' + 'minioadmin')
      }
    });

    // если нет, то ставим пустой путь
    if (!response.ok) {
      return null;
    }

    const json = getDecompressJson(await response.text());

    return json;
  };

  const getDecompressJson = (text: string): any => {
    const decompress = decompressJson(text);
    const json = JSON.parse(decompress);

    return json;
  };

  return { getFilePath, downloadFile, getLoadFile };
};

export default useFile;
