import { reactive } from 'vue';
import {
  ProductionPlanSortField,
  ProductionTaskResourceSortField
} from '@pksep/zod-shared';

import type {
  ExecutiveSortColumns,
  ExecutiveSortField,
  ExecutiveSorting
} from '../interface/executive-sorting';

export const defaultExecutiveSort = {
  sortField: ProductionTaskResourceSortField.startTime,
  sortDesc: false
} as const;

/** Синхронизирует исходное состояние стрелок с первой загрузкой списка. */
export const useExecutiveSorting = (): ExecutiveSorting => {
  const { startTime, entityCalculatedCreateTime } =
    ProductionTaskResourceSortField;
  const { productionDelay, calculatedStartTimeDelay } = ProductionPlanSortField;
  const sortThColumns = reactive<ExecutiveSortColumns>({
    [startTime]: { ...defaultExecutiveSort, number: 1 },
    [entityCalculatedCreateTime]: {
      sortField: entityCalculatedCreateTime,
      sortDesc: undefined,
      number: 0
    },
    [productionDelay]: {
      sortField: productionDelay,
      sortDesc: undefined,
      number: 0
    },
    [calculatedStartTimeDelay]: {
      sortField: calculatedStartTimeDelay,
      sortDesc: undefined,
      number: 0
    }
  });
  let usesDefaultSort = true;

  /** Первый ручной выбор получает приоритет над исходным порядком списка. */
  const startManualSort = (field: ExecutiveSortField): void => {
    if (usesDefaultSort && field !== startTime) {
      // Освобождаем первый приоритет для выбранной пользователем колонки.
      sortThColumns[startTime].sortDesc = undefined;
      sortThColumns[startTime].number = 0;
    }

    usesDefaultSort = false;
  };

  return { sortThColumns, startManualSort };
};
