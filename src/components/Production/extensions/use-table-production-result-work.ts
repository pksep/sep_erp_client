import { ITableProductionResultWorkItem } from '@/components/Production/interface';
import { ISwitchEmitItem } from '@/extensions/interface/interface';
import useCalendar from '@/extensions/use-calendar';
import useSwitch from '@/extensions/use-switch';
import { useProductionTaskStore } from '@/stores/production-task';
import { getTimeForRequest } from '@/utils/date/default-date';
import { IExtenstionOptions } from '@/utils/extensions/interface';
import { EnumSubdivision, ResultWorksData } from '@pksep/zod-shared';
import printJS from 'print-js';
import { onMounted, onUnmounted, reactive, watch } from 'vue';
import { isAbortError } from '@/utils/helpers/is-abort-error';
import { showMessage } from '@/utils/helpers/show-message';

const useTableProductionResultWork = (options?: IExtenstionOptions) => {
  const productionTaskStore = useProductionTaskStore();
  const { handleSwitch, types: switchTypes } = useSwitch([
    {
      label: 'Все',
      value: null
    },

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

  const { range, handleChange } = useCalendar({
    defaultRange: {
      start: new Date(),
      end: new Date()
    }
  });

  const state = reactive<{
    isScrolling: boolean;
    items: ITableProductionResultWorkItem[];
    type: EnumSubdivision | null;
    isCanWatch: boolean;
    isFetchError: boolean;
  }>({
    isScrolling: false,
    items: [],
    type: null,
    isCanWatch: true,
    isFetchError: false
  });

  watch([() => state.type, range], async () => {
    if (!state.isCanWatch) return;

    clearPagination();
    await fetchTasks();
  });

  const fetchTasks = async (): Promise<any | null> => {
    // Скрываем ошибку только таблицы результатов работ перед запросом.
    state.isFetchError = false;

    const func = async (): Promise<any | null> => {
      const date = getTimeForRequest(range.value);

      const res = await productionTaskStore.fetchGetResultWorks({
        dateRange: date,
        ...(state.type && { subdivisonType: state.type })
      });

      if (!res) {
        // Показываем уведомление и сохраняем текущие результаты работ.
        showMessage('', 'Не удалось загрузить результаты работ', 'e');
        state.isFetchError = true;
        return;
      }

      state.items = res.map(getTableItem);

      return res;
    };

    try {
      if (options?.decorators?.fetch) {
        const res = await options.decorators.fetch(func)();

        return res;
      }

      return await func();
    } catch (error) {
      // Отмена запроса не считается ошибкой загрузки.
      if (isAbortError(error)) return;

      // Сохраняем строки и показываем кнопку повторного запроса.
      state.isFetchError = true;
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

  const reset = (): void => {
    state.isCanWatch = false;
    state.type = EnumSubdivision.Assemble;
    state.isCanWatch = true;
  };

  const getTableItem = (
    item: ResultWorksData
  ): ITableProductionResultWorkItem => {
    return {
      countEntity: item.entitiesCount,
      countPosition: item.positionCount,
      executionTime: item.executionTime,
      id: item.user.id,
      name: item.user.login,
      tabel: item.user.tabel
    };
  };

  const unmountSwitch = (choosed: ISwitchEmitItem<EnumSubdivision>): void => {
    state.type = handleSwitch(choosed);
  };

  const handlePrint = (): void => {
    printJS({
      printable: 'body-production-result-work',
      type: 'html',
      targetStyles: ['*'],
      documentTitle: 'Результаты работ',
      font_size: '10pt',
      maxWidth: '100%',
      style: `
      @media print {
        * {
          overflow: visible !important;
          height: auto !important;
        }
        body {
          zoom: 0.8;
        }

        .no-print {
          display: none !important;
        }

        .static {
          position: static !important;
        }
      }
    `
    });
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
    fetchTasks,
    handlePrint
  };
};

export default useTableProductionResultWork;
