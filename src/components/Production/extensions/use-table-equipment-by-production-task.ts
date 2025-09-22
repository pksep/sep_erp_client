import { useProductionTaskStore } from '@/stores/production-task';
import { getTimeMinutes } from '@/utils/date/default-date';
import { IExtenstionOptions } from '@/utils/extensions/interface';
import { printFromHtml } from '@/utils/print/print-from-html';
import { StockOrderType } from '@sep-erp-server/zod-shared';
import { storeToRefs } from 'pinia';
import { onMounted, onUnmounted, reactive } from 'vue';

const useTableEquipmentByProductionTask = (options?: IExtenstionOptions) => {
  const productionTaskStore = useProductionTaskStore();
  const { getAllTaskForAllEquipment } = storeToRefs(productionTaskStore);

  const state = reactive<{
    isScrolling: boolean;
    items: any[];
    orderType: StockOrderType;
  }>({
    isScrolling: false,
    items: [],
    orderType: StockOrderType.ass
  });

  const fetchTasks = async (): Promise<any | null> => {
    const func = async (): Promise<any | null> => {
      const res = await productionTaskStore.fetchGetTaskForAllEquipment();

      if (!res) return;

      state.items = getAllTaskForAllEquipment.value.map(getTableItem);

      return res;
    };

    if (options?.decorators?.fetch) {
      const res = await options.decorators.fetch(func)();

      return res;
    }

    return await func();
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

  const handlePrint = (): void => {
    printFromHtml('#body-equipment-by-production-task', {
      documentTitle: 'Оборудование по производственным заданиям'
    });
  };

  onMounted(async () => {
    clearPagination();
    await fetchTasks();
  });

  onUnmounted(() => {
    clearPagination();
  });

  return {
    state,
    clearPagination,
    fetchTasks,
    handlePrint
  };
};

export default useTableEquipmentByProductionTask;
