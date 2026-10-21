import { WorkStartCalcType, WorkStartCalcTypeFilter } from '@pksep/zod-shared';
import type { WorkStartCalcTypeSelection } from '@/UI/Filters/interface';

/** Отличает неавтоматический расчёт и ручное начало конкретной доли операции. */
export const hasNonAutomaticWorkStart = (
  workStartCalcType?: string | null,
  isManualStartTime = false
): boolean => {
  // Отсутствующий тип не считаем неавтоматическим; ручная дата имеет свой признак.
  return (
    isManualStartTime ||
    Boolean(
      workStartCalcType && workStartCalcType !== WorkStartCalcType.automatic
    )
  );
};

/** Восстанавливает поддерживаемое значение фильтра из URL, иначе показывает все строки. */
export const parseWorkStartCalcTypeSelection = (
  value: unknown,
  includeBoardTasks = false
): WorkStartCalcTypeSelection => {
  // Неизвестные и множественные query-значения не должны скрывать задания.
  return (includeBoardTasks && value === 'board') ||
    Object.values(WorkStartCalcTypeFilter).some(option => option === value)
    ? (value as WorkStartCalcTypeSelection)
    : WorkStartCalcTypeFilter.all;
};

/** Переводит выбор интерфейса в существующий контракт таблиц и Excel. */
export const getWorkStartCalcTypeFilters = (
  value: WorkStartCalcTypeSelection
): WorkStartCalcTypeFilter[] => {
  // Для задач читаем метаданные исполнителя прежним API; строки ПЗ исключает модель таблицы.
  if (value === 'board') {
    return [WorkStartCalcTypeFilter.all];
  }

  return [value];
};

/** Задачи досок отображаются отдельно от производственных способов расчёта. */
export const includesBoardTasksByCalcType = (
  value: WorkStartCalcTypeSelection
): boolean => {
  // Частные типы производственных операций не применяются к задачам досок.
  return value === WorkStartCalcTypeFilter.all || value === 'board';
};
