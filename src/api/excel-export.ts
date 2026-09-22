import serverApi from '@/utils/api/server-api';
import type {
  CreateExcelExportDtoZodType,
  ExcelExportCreated,
  ExcelExportStatusType,
  ExcelExportHistory
} from '@pksep/zod-shared';

/**
 * Возвращает методы общего серверного экспорта в Excel.
 * @returns Методы создания, проверки и скачивания экспорта.
 */
const useExcelExportApi = () => {
  /**
   * Ставит новый экспорт в общую очередь.
   * @param request - Тип отчёта и параметры его формирования.
   * @returns Созданное задание экспорта.
   */
  const createExcelExport = async (
    request: CreateExcelExportDtoZodType
  ): Promise<ExcelExportCreated> => {
    const timeZone = Intl.DateTimeFormat().resolvedOptions().timeZone;

    // Сервер сразу отвечает идентификатором, не удерживая HTTP-запрос до готовности файла.
    const response = await serverApi.post('/excel-exports', request, {
      parsed: true,
      requset: {
        headers: timeZone ? { 'X-Time-Zone': timeZone } : undefined
      }
    });

    // Reqi описывает любой разобранный ответ объединённым типом, контракт этого маршрута всегда объектный.
    return response as ExcelExportCreated;
  };

  /** Загружает сжатый снимок прежней печати и сразу создаёт задание PDF. */
  const createPrintExport = async (
    snapshot: Blob
  ): Promise<ExcelExportCreated> => {
    const timeZone = Intl.DateTimeFormat().resolvedOptions().timeZone;
    const form = new FormData();

    form.append('snapshot', snapshot, 'warehouse-shipment-print.html.gz');
    const response = await serverApi.post('/excel-exports/print', form, {
      parsed: true,
      requset: {
        headers: timeZone ? { 'X-Time-Zone': timeZone } : undefined
      }
    });

    return response as ExcelExportCreated;
  };

  /**
   * Получает текущее состояние задания экспорта.
   * @param id - Идентификатор задания.
   * @returns Состояние фонового формирования файла.
   */
  const fetchExcelExportState = async (
    id: string
  ): Promise<ExcelExportStatusType> => {
    // Запрашиваем только лёгкий статус, пока worker формирует таблицу.
    const response = await serverApi.get(`/excel-exports/status/${id}`, {
      parsed: true
    });

    // Маршрут статуса возвращает объект единого контракта экспорта.
    return response as ExcelExportStatusType;
  };

  /**
   * Загружает готовый файл экспорта.
   * @param id - Идентификатор завершённого задания.
   * @returns HTTP-ответ с XLSX-файлом и его заголовками.
   */
  const downloadExcelExport = async (
    id: string,
    signal?: AbortSignal
  ): Promise<Response> => {
    // Оставляем ответ неразобранным, чтобы сохранить бинарный файл и исходное имя.
    return serverApi.get(`/excel-exports/download/${id}`, {
      parsed: false,
      request: { signal }
    });
  };

  /** Читает одну ограниченную страницу истории владельца. */
  const fetchHistory = async (before?: number): Promise<ExcelExportHistory> => {
    return (await serverApi.get(
      `/excel-exports${before ? `?before=${before}` : ''}`,
      { parsed: true }
    )) as ExcelExportHistory;
  };
  /** Отменяет выбранное задание, не затрагивая другие отчёты. */
  const cancelExport = async (id: string): Promise<void> => {
    await serverApi.post(`/excel-exports/${id}/cancel`, {});
  };
  /** Удаляет готовый файл владельца и запись истории. */
  const removeExport = async (id: string): Promise<void> => {
    await serverApi.delete(`/excel-exports/${id}`);
  };
  /** Отмечает просмотренными только показанные готовые файлы. */
  const markSeen = async (
    ids: string[]
  ): Promise<Pick<ExcelExportHistory, 'unreadCount'>> => {
    return (await serverApi.post(
      '/excel-exports/seen',
      { ids },
      { parsed: true }
    )) as Pick<ExcelExportHistory, 'unreadCount'>;
  };

  return {
    createExcelExport,
    createPrintExport,
    fetchExcelExportState,
    downloadExcelExport,
    fetchHistory,
    cancelExport,
    removeExport,
    markSeen
  };
};

export default useExcelExportApi;
