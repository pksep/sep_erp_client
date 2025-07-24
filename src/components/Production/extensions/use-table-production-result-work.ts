import { ITableUserByProductionTaskItem } from '@/components/Production/interface';
import { ISwitchEmitItem } from '@/extensions/interface/interface';
import useCalendar from '@/extensions/use-calendar';
import useSwitch from '@/extensions/use-switch';
import { useProductionTaskStore } from '@/stores/production-task';
import { getUTCDate } from '@/utils/date/get-utc-date';
import { IExtenstionOptions } from '@/utils/extensions/interface';
import {
  DateRangeType,
  EnumSubdivision,
  IUnicalUsers
} from '@sep-erp-server/zod-shared';
import { storeToRefs } from 'pinia';
import { onMounted, onUnmounted, reactive, watch } from 'vue';

const useTableProductionResultWork = (options?: IExtenstionOptions) => {
  const productionTaskStore = useProductionTaskStore();
  const { handleSwitch, types: switchTypes } = useSwitch([
    {
      label: 'Сборка',
      value: EnumSubdivision.Assemble
    },

    {
      label: 'Склад',
      value: EnumSubdivision.Sclad
    },

    {
      label: 'Металлообработка',
      value: EnumSubdivision.Metaloworking
    }
  ]);

  const { range, handleChange } = useCalendar();

  const { getAllTaskForAllUser } = storeToRefs(productionTaskStore);

  const state = reactive<{
    isScrolling: boolean;
    items: ITableUserByProductionTaskItem[];
    type: EnumSubdivision;
    isCanWatch: boolean;
  }>({
    isScrolling: false,
    items: [],
    type: EnumSubdivision.Assemble,
    isCanWatch: true
  });

  watch(
    () => state.type,
    async () => {
      if (!state.isCanWatch) return;

      clearPagination();
      await fetchTasks();
    }
  );

  const fetchTasks = async (): Promise<any | null> => {
    const func = async (): Promise<any | null> => {
      const date: DateRangeType = {
        start: range.value.start
          ? getUTCDate(range.value.start)
          : getUTCDate(new Date(2000, 0, 1)),
        end: range.value.end
          ? getUTCDate(range.value.end)
          : getUTCDate(new Date(2100, 0, 1))
      };

      const res = await productionTaskStore.fetchGetResultWorks({
        dateRange: date,
        subdivisonType: state.type
      });

      if (!res) return;

      state.items = getAllTaskForAllUser.value.map(getTableItem);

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

  const reset = (): void => {
    state.isCanWatch = false;
    state.type = EnumSubdivision.Assemble;
    state.isCanWatch = true;
  };

  const getTableItem = (item: IUnicalUsers): ITableUserByProductionTaskItem => {
    return {
      employee: {
        countEntity: item.employment.quantityEntities,
        countPostion: item.employment.quantityPositions,
        time: getTime(item.employment.executionTime)
      },
      currentEmployee: item.currentEmployment.map(current => ({
        countEntity: current.quantityEntities,
        countPostion: current.quantityPositions,
        time: getTime(current.executionTime),
        operationName: current.full_name,
        operationId: current.tOperationId
      })),
      id: item.userId,
      tabelNumber: item.tabel,
      name: item.login
    };
  };

  const getTime = (hour: number): string => {
    const minuts = Number((hour * 60).toFixed(2));
    hour = Number(hour.toFixed(2));
    return `${hour} / ${minuts}`;
  };

  const unmountSwitch = (choosed: ISwitchEmitItem<EnumSubdivision>): void => {
    state.type = handleSwitch(choosed);
  };

  onMounted(async () => {
    clearPagination();
    fetchTasks();
  });

  onUnmounted(() => {
    reset();
    clearPagination();
  });

  return {
    unmountSwitch,
    handleChange,
    range,
    switchTypes,
    state,
    clearPagination,
    fetchTasks
  };
};

export default useTableProductionResultWork;
