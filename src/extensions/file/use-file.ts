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

    const name = getFilenameFromDisposition(
      response.headers.get('content-disposition')
    );

    const blob = await response.blob();
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = name || 'downloaded-file';
    a.click();

    document.body.removeChild(a);
    URL.revokeObjectURL(url); // Освобождаем память
  };

  const getFilenameFromDisposition = (disposition: string) => {
    if (!disposition) return null;

    // 1. Сначала пробуем filename*
    let match = /filename\*\s*=\s*UTF-8''([^;\n]+)/i.exec(disposition);
    if (match) {
      return decodeURIComponent(match[1]); // Декодируем %D0%A1...
    }

    // 2. Если нет filename* → пробуем обычный filename
    match = /filename="?([^;"\n]+)"?/i.exec(disposition);
    if (match) {
      // Тут может быть кракозябра, если сервер отдал UTF-8 без кодировки
      const latin1Str = match[1];
      return new TextDecoder('utf-8').decode(
        new Uint8Array([...latin1Str].map(c => c.charCodeAt(0)))
      );
    }

    return null;
  };

  return { getFilePath, downloadFile };
};
export default useFile;
