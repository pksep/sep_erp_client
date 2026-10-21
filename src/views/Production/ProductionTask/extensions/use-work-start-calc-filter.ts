import { computed } from 'vue';
import { useRoute } from 'vue-router';
import { WorkStartCalcTypeFilter } from '@pksep/zod-shared';
import useFilters from '@/extensions/filters/use-filter';
import type { WorkStartCalcTypeSelection } from '@/UI/Filters/interface';
import {
  getWorkStartCalcTypeFilters,
  parseWorkStartCalcTypeSelection
} from '@/utils/work-start-calc-filter';
import type { IWorkStartCalcFilterModel } from '../interface/work-start-calc-filter';

/** Хранит независимый фильтр раздела в URL для возврата назад и обновления страницы. */
export const useWorkStartCalcFilter = (
  queryKey: string,
  includeBoardTasks = false
): IWorkStartCalcFilterModel => {
  const route = useRoute();
  const { setQueries } = useFilters();

  const selection = computed<WorkStartCalcTypeSelection>({
    // Читаем URL после завершения перехода, до перезагрузки данных таблицы.
    get: (): WorkStartCalcTypeSelection =>
      parseWorkStartCalcTypeSelection(route.query[queryKey], includeBoardTasks),
    set: (value: WorkStartCalcTypeSelection): void => {
      // «Все» сохраняет прежний URL без лишнего параметра.
      setQueries({
        [queryKey]: value === WorkStartCalcTypeFilter.all ? undefined : value
      });
    }
  });
  const filters = computed<WorkStartCalcTypeFilter[]>(() =>
    getWorkStartCalcTypeFilters(selection.value)
  );

  return { selection, filters };
};
