import { useAuthStore } from '@/stores/auth';
import { PATH_TO_FILE_CDN } from '@/utils/path';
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

    // если передали полный путь, то просто возвращаем с токеном
    if (filePath.startsWith(PATH_TO_FILE_CDN)) {
      return filePath + '?jwt=' + token;
    }

    return PATH_TO_FILE_CDN + filePath + '?jwt=' + token;
  };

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

    const body = await response.json();

    const name = body.filename;

    const url = body.url;

    const responseImage = await fetch(url);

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

  const getLoadFile = async (
    url: string
  ): Promise<{
    url: string;
    filename: string;
  } | null> => {
    const requestUrl = getFilePath(url);

    // Получаем файл
    const response = await fetch(requestUrl);

    // если нет, то ставим пустой путь
    if (!response.ok) {
      return null;
    }

    const json = await response.json();

    return json;
  };

  return { getFilePath, downloadFile, getLoadFile };
};
export default useFile;
