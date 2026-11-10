import {
  ExcelExportReportType,
  OperationPathExcelExportSourceType
} from '@pksep/zod-shared';
import useExcelExport from '@/extensions/excel-export/use-excel-export';
import type { OperationPathExcelExport } from './interfaces/operation-path-excel-export';

/**
 * Подключает единый Excel-экспорт к любой оболочке производственного пути.
 * @param sourceType Тип производственной сущности.
 * @param getSourceId Получает актуальный идентификатор открытого окна.
 * @param getProductionTaskId Получает выбранное ПЗ для расчётов его операций.
 * @returns Состояние общей очереди и функция запуска экспорта.
 */
const useOperationPathExcelExport = (
  sourceType: OperationPathExcelExportSourceType,
  getSourceId: () => number | null | undefined,
  getProductionTaskId: () => number | null | undefined = (): undefined =>
    undefined
): OperationPathExcelExport => {
  const { exportDisabledReason, isExporting, startExcelExport } =
    useExcelExport();

  /**
   * Ставит производственный путь текущей сущности в общую очередь Excel.
   * @returns `true`, если готовый файл успешно скачан.
   */
  const exportOperationPathToExcel = async (): Promise<boolean> => {
    const sourceId = getSourceId();

    // Закрытое или ещё не инициализированное окно не создаёт пустое задание.
    if (!sourceId) return false;

    // Общая таблица не имеет выбора колонок, поэтому полный набор определяет сервер.
    return startExcelExport({
      reportType: ExcelExportReportType.operationPath,
      filters: {
        sourceType,
        sourceId,
        productionTaskId: getProductionTaskId() || undefined
      }
    });
  };

  return {
    exportDisabledReason,
    exportOperationPathToExcel,
    isExporting
  };
};

export default useOperationPathExcelExport;
