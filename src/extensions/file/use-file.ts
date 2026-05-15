import imageApi from '@/utils/api/image-api';
import { isClientError, isNotFoundError } from '@pksep/reqi';

type TExpectedFileType = 'img' | 'pdf' | 'movi' | 'doc';

const useFile = () => {
  /**
   * Возвращает путь до файла по наменованию файла
   * @param filePath
   * @returns
   */

  /**
   * Вызывает скачивание файла
   * @param filePath
   * @returns
   */
  const downloadFile = async (
    filePath: string,
    name?: string
  ): Promise<void> => {
    try {
      if (filePath === '') {
        return;
      }

      const response = await imageApi.get(filePath);

      const blob = await response.blob();
      const a = document.createElement('a');
      a.href = URL.createObjectURL(blob);
      a.download = name || filePath || 'downloaded-file';
      a.click();

      URL.revokeObjectURL(filePath); // Освобождаем память
    } catch (error) {
      if (isClientError(error)) {
        return;
      }

      throw error;
    }
  };

  /**
   * Проверяет, что backend не отдал html/json вместо бинарного файла.
   */
  const isInvalidBinaryResponse = (contentType: string): boolean =>
    contentType.includes('text/html') ||
    contentType.includes('application/json');

  /**
   * Проверяет, подходит ли content-type под ожидаемый тип файла.
   */
  const isMatchedExpectedType = (
    contentType: string,
    expectedType?: TExpectedFileType
  ): boolean => {
    // Если сервер не прислал content-type, не блокируем загрузку по этой причине.
    if (!contentType || !expectedType) {
      return true;
    }

    if (contentType.includes('application/octet-stream')) {
      return true;
    }

    if (expectedType === 'img') {
      return contentType.startsWith('image/');
    }

    if (expectedType === 'pdf') {
      return contentType.includes('application/pdf');
    }

    // Для остальных файлов на этом уровне валидация не требуется.
    return true;
  };

  /**
   * Возвращает путь до файла в Minio после базовой проверки ответа.
   */
  const getLoadFile = async (
    url: string,
    expectedType?: TExpectedFileType
  ): Promise<string | null> => {
    try {
      const isExist = await imageApi.head(url);
      if (!isExist.ok) {
        return null;
      }

      // Проверяем content-type, чтобы не передавать viewer html-страницу 404.
      const contentType = isExist.headers.get('content-type')?.toLowerCase();
      if (
        contentType &&
        (isInvalidBinaryResponse(contentType) ||
          !isMatchedExpectedType(contentType, expectedType))
      ) {
        return null;
      }

      return isExist.url;
    } catch (error) {
      if (isNotFoundError(error)) {
        return null;
      }

      throw error;
    }
  };

  return { downloadFile, getLoadFile };
};

export default useFile;
