import {
  CreateProductionEquipmentSummaryExcelExportSchema,
  ExcelExportReportType,
  type CreateProductionEquipmentSummaryExcelExport
} from '@pksep/zod-shared';
import { useProductionTaskStore } from '@/stores/production-task';
import useTypeOperationFilter from '@/UI/Filters/extension/use-type-operation-filter';
import { showMessage } from '@/utils/helpers/show-message';
import { getTimeMinutes } from '@/utils/date/default-date';
import { IExtenstionOptions } from '@/utils/extensions/interface';
import { isClientError } from '@pksep/reqi';
import { StockOrderType } from '@pksep/zod-shared';
import { storeToRefs } from 'pinia';
import { onMounted, onUnmounted, reactive, watch } from 'vue';
import { isAbortError } from '@/utils/helpers/is-abort-error';
import { printFromHtml } from '@/utils/print/print-from-html';

const useTableEquipmentByProductionTask = (options?: IExtenstionOptions) => {
  const productionTaskStore = useProductionTaskStore();
  const { getAllTaskForAllEquipment } = storeToRefs(productionTaskStore);
  const state = reactive<{
    isScrolling: boolean;
    items: any[];
    orderType: StockOrderType;
    typeOperationId: string;
    isFetching: boolean;
    isFetchError: boolean;
  }>({
    isScrolling: false,
    isFetching: false,
    items: [],
    orderType: StockOrderType.ass,
    typeOperationId: '',
    isFetchError: false
  });
  const { state: stateTypeOperationFilter, setOptions } =
    useTypeOperationFilter();

  watch(
    () => state.typeOperationId,
    () => {
      clearPagination();
      fetchTasks();
    }
  );

  const fetchTasks = async (): Promise<any | null> => {
    if (state.isFetching) return;

    // Скрываем ошибку только таблицы оборудования перед запросом.
    state.isFetchError = false;
    state.isFetching = true;

    try {
      const func = async (): Promise<any | null> => {
        const res = await productionTaskStore.fetchGetTaskForAllEquipment(
          state.typeOperationId
        );

        if (!res) {
          // Показываем уведомление и сохраняем текущие строки оборудования.
          showMessage('', 'Не удалось загрузить оборудование по ПЗ', 'e');
          state.isFetchError = true;
          return;
        }

        state.items = getAllTaskForAllEquipment.value.map(getTableItem);

        if (stateTypeOperationFilter.options.length === 0)
          setOptions(res.operations);
        return res;
      };

      if (options?.decorators?.fetch) {
        const res = await options.decorators.fetch(func)();

        return res;
      }

      return await func();
    } catch (error) {
      // Отмена запроса не считается ошибкой загрузки.
      if (isAbortError(error)) return;

      // Ошибка относится только к таблице оборудования.
      state.isFetchError = true;

      if (isClientError(error)) {
        showMessage('', error.message, 'e');
        return;
      }
    } finally {
      state.isFetching = false;
    }
  };

  const clearPagination = (): void => {
    const func = (): void => {
      productionTaskStore.cleanProductionTask();
    };

    if (options?.decorators?.clearPagination) {
      options.decorators.clearPagination(func)();
      return;
    }

    func();
  };

  const getTableItem = (item: any): any => {
    return {
      employee: {
        countEntity: item.employment.quantityEntities,
        countPostion: item.employment.quantityPositions,
        time: getTimeMinutes(item.employment.executionTime)
      },
      currentEmployee: item.currentEmployment.map(current => ({
        countEntity: current.quantityEntities,
        countPostion: current.quantityPositions,
        time: getTimeMinutes(current.executionTime),
        operationName: current.full_name,
        operationId: current.tOperationId
      })),
      id: item.equipmentId,
      name: item.name
    };
  };

  /**
   * Печатает прежнее представление оборудования по производственным заданиям.
   */
  const handlePrint = async (
    columnSelection: ReadonlySet<string>
  ): Promise<void> => {
    await printFromHtml('#body-equipment-by-production-task', {
      columnSelection,
      documentTitle: 'Оборудование по производственным заданиям'
    });
  };

  /** Собирает текущие фильтры сводки без изменения таблицы. */
  const getExportFilters = () => ({
    typeOperationId: Number(state.typeOperationId) || null
  });

  /** Проверяет колонки и передаёт штатную выборку общей очереди экспорта. */
  const createExcelExportRequest = (
    columns: string[]
  ): CreateProductionEquipmentSummaryExcelExport =>
    CreateProductionEquipmentSummaryExcelExportSchema.parse({
      reportType: ExcelExportReportType.productionEquipmentSummary,
      columns,
      filters: getExportFilters()
    });

  onMounted(async () => {
    clearPagination();
    await Promise.all([fetchTasks()]);
  });

  onUnmounted(() => {
    clearPagination();
  });

  return {
    state,
    clearPagination,
    fetchTasks,
    createExcelExportRequest,
    handlePrint,
    stateTypeOperationFilter
  };
};

export default useTableEquipmentByProductionTask;
