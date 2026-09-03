import type {
  OperationPathExcelExportColumn,
  OperationPathExcelExportSourceType
} from '@/api/interface/excel-export.interface';
import useExcelExport from '@/extensions/excel-export/use-excel-export';

const OPERATION_PATH_EXCEL_EXPORT_COLUMNS: OperationPathExcelExportColumn[] = [
  'number',
  'operation',
  'startTime',
  'requiredTime',
  'calculatedTime',
  'unitTime',
  'totalTime',
  'remainingTime',
  'completionPercent',
  'maked',
  'remainder',
  'dateExecution',
  'countOfComplete',
  'executor'
];

/**
 * Подключает единый Excel-экспорт к любой оболочке производственного пути.
 * @param sourceType Тип производственной сущности.
 * @param getSourceId Получает актуальный идентификатор открытого окна.
 * @returns Состояние общей очереди и функция запуска экспорта.
 */
const useOperationPathExcelExport = (
  sourceType: OperationPathExcelExportSourceType,
  getSourceId: () => number | null | undefined
) => {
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

    // Общая таблица не имеет выбора колонок, поэтому передаём полный набор.
    return startExcelExport({
      reportType: 'production.operation-path',
      columns: OPERATION_PATH_EXCEL_EXPORT_COLUMNS,
      filters: { sourceType, sourceId }
    });
  };

  return {
    exportDisabledReason,
    exportOperationPathToExcel,
    isExporting
  };
};

export default useOperationPathExcelExport;
