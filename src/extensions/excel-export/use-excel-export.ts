import { computed, ref } from 'vue';
import { isClientError } from '@pksep/reqi';
import {
  ExcelExportStatus,
  type CreateExcelExportDtoZodType
} from '@pksep/zod-shared';
import useExcelExportApi from '@/api/excel-export';
import loadFile from '@/utils/file/load-file';
import { showMessage } from '@/utils';

const POLL_INTERVAL_MS = 1500;

/**
 * Ожидает перед следующей проверкой состояния очереди.
 * @param timeout - Интервал ожидания в миллисекундах.
 * @returns Промис, завершающийся после указанного интервала.
 */
const wait = (timeout: number): Promise<void> => {
  // Таймер не блокирует интерфейс во время фонового экспорта.
  return new Promise(resolve => window.setTimeout(resolve, timeout));
};

/**
 * Извлекает имя файла из HTTP-заголовка Content-Disposition.
 * @param response - Ответ сервера с готовым файлом.
 * @returns Имя файла для системного диалога скачивания.
 */
const getDownloadFileName = (response: Response): string => {
  // Сначала используем UTF-8 вариант, чтобы сохранить кириллицу в имени.
  const disposition = response.headers.get('content-disposition') || '';
  const utfFileName = disposition.match(/filename\*=UTF-8''([^;]+)/i)?.[1];

  if (utfFileName) return decodeURIComponent(utfFileName);

  // Обычный filename остаётся запасным вариантом для прокси без filename*.
  const plainFileName = disposition.match(/filename="?([^";]+)"?/i)?.[1];

  return plainFileName || 'export.xlsx';
};

/**
 * Управляет полным клиентским циклом экспорта: очередь, ожидание и скачивание.
 * @returns Состояние и функция запуска экспорта.
 */
const useExcelExport = () => {
  const isExporting = ref(false);
  const exportDisabledReason = computed(() =>
    isExporting.value ? 'Файл формируется. Дождитесь завершения экспорта.' : ''
  );
  const { createExcelExport, fetchExcelExportState, downloadExcelExport } =
    useExcelExportApi();

  /**
   * Ставит отчёт в очередь и скачивает его после завершения.
   * @param request - Тип отчёта и параметры его формирования.
   * @returns `true`, если файл успешно скачан.
   */
  const startExcelExport = async (
    request: CreateExcelExportDtoZodType
  ): Promise<boolean> => {
    // Повторный клик не должен создавать дубликат текущего задания.
    if (isExporting.value) return false;

    isExporting.value = true;

    try {
      const created = await createExcelExport(request);
      showMessage('', 'Экспорт поставлен в общую очередь', 'i');

      let state = await fetchExcelExportState(created.id);

      while (
        state.status === ExcelExportStatus.queued ||
        state.status === ExcelExportStatus.processing
      ) {
        // Частый лёгкий опрос позволяет начать скачивание сразу после готовности.
        await wait(POLL_INTERVAL_MS);
        state = await fetchExcelExportState(created.id);
      }

      if (state.status === ExcelExportStatus.failed) {
        throw new Error(state.error || 'Не удалось сформировать Excel-файл');
      }

      const response = await downloadExcelExport(created.id);
      const blob = await response.blob();

      loadFile(blob, getDownloadFileName(response));
      // Большой отчёт приходит одним архивом, имя и расширение задаёт сервер.
      const resultLabel = response.headers
        .get('content-type')
        ?.includes('application/zip')
        ? 'ZIP с Excel-файлами готов'
        : 'Excel-файл готов';
      showMessage('', `${resultLabel}: ${state.rowCount || 0} строк`, 's');

      return true;
    } catch (error) {
      // Для ожидаемой API-ошибки показываем серверное сообщение, для остальных — безопасный текст.
      const message = isClientError(error)
        ? error.message
        : error instanceof Error
          ? error.message
          : 'Не удалось выполнить экспорт в Excel';

      showMessage('', message, 'e');

      return false;
    } finally {
      // После любого результата пользователь может повторить выгрузку.
      isExporting.value = false;
    }
  };

  return { exportDisabledReason, isExporting, startExcelExport };
};

export default useExcelExport;
