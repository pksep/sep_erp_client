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
  value: unknown
): WorkStartCalcTypeSelection => {
  // Неизвестные и множественные query-значения не должны скрывать задания.
  return value === 'other' ||
    Object.values(WorkStartCalcTypeFilter).some(option => option === value)
    ? (value as WorkStartCalcTypeSelection)
    : WorkStartCalcTypeFilter.all;
};

/** Переводит выбор интерфейса в существующий контракт таблиц и Excel. */
export const getWorkStartCalcTypeFilters = (
  value: WorkStartCalcTypeSelection
): WorkStartCalcTypeFilter[] => {
  // Сохраняем серверное разделение рассчитанных и ручных начал, включая доли операций.
  if (value === 'other') {
    return [
      WorkStartCalcTypeFilter.byPrevOperation,
      WorkStartCalcTypeFilter.byNextOperation
    ];
  }

  return [value];
};

/** Задачи Board относятся к остальному типу и не имеют производственного способа расчёта. */
export const includesBoardTasksByCalcType = (
  value: WorkStartCalcTypeSelection
): boolean => {
  // Частные типы производственных операций не применяются к задачам досок.
  return value === WorkStartCalcTypeFilter.all || value === 'other';
};
