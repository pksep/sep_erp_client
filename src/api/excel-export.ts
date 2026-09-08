import serverApi from '@/utils/api/server-api';
import type {
  CreateExcelExportDtoZodType,
  ExcelExportCreated,
  ExcelExportStatusType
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
    // Сервер сразу отвечает идентификатором, не удерживая HTTP-запрос до готовности файла.
    const response = await serverApi.post('/excel-exports', request, {
      parsed: true
    });

    // Reqi описывает любой разобранный ответ объединённым типом, контракт этого маршрута всегда объектный.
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
  const downloadExcelExport = async (id: string): Promise<Response> => {
    // Оставляем ответ неразобранным, чтобы сохранить бинарный файл и исходное имя.
    return serverApi.get(`/excel-exports/download/${id}`, { parsed: false });
  };

  return {
    createExcelExport,
    fetchExcelExportState,
    downloadExcelExport
  };
};

export default useExcelExportApi;
