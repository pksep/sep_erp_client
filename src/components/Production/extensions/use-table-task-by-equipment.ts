import { getTimeFromHour } from '@/utils/time';
import { ITableTaskByEquipmentItem } from '@/components/Production/interface';

import { getLocalDate } from '@/utils/date/date-to-locale';
import { IExtenstionOptions } from '@/utils/extensions/interface';
import { handleScroll } from '@/utils/pagination';
import {
  ModelProductionTask,
  StatusProductionTaskEnum,
  StockOrderType
} from '@pksep/zod-shared';

import { onMounted, onUnmounted, reactive } from 'vue';
import { isAbortError } from '@/utils/helpers/is-abort-error';
import { showMessage } from '@/utils/helpers/show-message';
import useProductionTaskApi from '@/api/production-task';
import { useTableRows } from '@/extensions/use-table-rows';

const useTableTaskByEquipment = (options?: IExtenstionOptions) => {
  const productionTaskApi = useProductionTaskApi();
  const {
    rows: getProductionTask,
    count: getProductionTaskCount,
    clear: clearTasks
  } = useTableRows<ModelProductionTask>();

  const state = reactive<{
    isScrolling: boolean;
    items: ITableTaskByEquipmentItem[];
    isCanWatch: boolean;
    page: number;
    status: StatusProductionTaskEnum;
    responsibleEquipmentIds: number[];
    isFetchError: boolean;
  }>({
    isScrolling: false,
    items: [],
    isCanWatch: true,
    page: 0,
    status: StatusProductionTaskEnum.active,
    responsibleEquipmentIds: [],
    isFetchError: false
  });

  const fetchTasks = async (): Promise<any | null> => {
    // Скрываем ошибку только таблицы ПЗ оборудования перед запросом.
    state.isFetchError = false;

    const func = async (): Promise<any | null> => {
      const res = await productionTaskApi.fetchProductionTasksWithOperations({
        page: state.page,
        isBan: state.status === StatusProductionTaskEnum.archive,
        responsibleEquipmentIds: state.responsibleEquipmentIds
      });

      if (!res) {
        // Показываем уведомление и сохраняем текущие строки ПЗ оборудования.
        showMessage('', 'Не удалось загрузить ПЗ оборудования', 'e');
        state.isFetchError = true;
        return;
      }

      // Пагинация принадлежит этому экземпляру, а не соседней таблице ПЗ.
      getProductionTask.value = getProductionTask.value.concat(res.rows);
      getProductionTaskCount.value = res.rows.length ? res.count : undefined;
      state.items = getProductionTask.value.map(getTableItem);

      return res;
    };

    try {
      if (options?.decorators?.fetch) {
        return await options.decorators.fetch(func)();
      }

      return await func();
    } catch (error) {
      // Отмена запроса не считается ошибкой загрузки.
      if (isAbortError(error)) return;

      // Сохраняем строки и показываем возможность повторного запроса.
      state.isFetchError = true;
    }
  };

  const paginationFetch = async (): Promise<void> => {
    if (getProductionTask.value.length) {
      state.page += 1;
      await fetchTasks();
    }
  };

  const clearPagination = (): void => {
    const func = (): void => {
      state.page = 0;
      clearTasks();
    };

    if (options?.decorators?.clearPagination) {
      options.decorators.clearPagination(func)();
      return;
    }

    func();
  };

  const callPagination = (event: Event): void => {
    handleScroll({
      event,
      fetchFunction: paginationFetch,
      itemsCount: getProductionTaskCount.value,
      itemsLength: getProductionTask.value.length,
      state: state,
      scrollElement: '.scroll-wrapper__slot'
    });
  };

  const getTableItem = (
    item: ModelProductionTask & {
      createdAt: string;
      commonTimeExecution: number;
      description: string;
    }
  ): ITableTaskByEquipmentItem => {
    return {
      id: item.id,
      dateCreate: getLocalDate(item.createdAt, '-'),
      type: getType(item.working_type),
      timeExecution: getTime(item.commonTimeExecution),
      totalPercent: 0,
      dateExecution: getLocalDate(item.due_data),
      description: item.description
    };
  };

  const getType = (type: StockOrderType): string => {
    switch (type) {
      case StockOrderType.ass:
        return 'СБ';
        break;

      default:
        return 'МО';
        break;
    }
  };

  const getTime = (hour: number): string => {
    // Форматируем исходные часы после всех расчётов.
    return getTimeFromHour(hour);
  };

  const reset = (): void => {
    state.isCanWatch = false;
    state.responsibleEquipmentIds = [];
    state.status = StatusProductionTaskEnum.active;
    state.items = [];
    state.isCanWatch = true;
  };

  onMounted(async () => {
    clearPagination();
  });

  onUnmounted(() => {
    reset();
    clearPagination();
  });

  return {
    state,
    clearPagination,
    callPagination,
    reset,
    fetchTasks
  };
};

export default useTableTaskByEquipment;
