import { WorkStartCalcType, WorkStartCalcTypeFilter } from '@pksep/zod-shared';
import type { WorkStartCalcTypeSelection } from '@/UI/Filters/interface';

/** Подсвечивает неавтоматический расчёт или вручную закреплённое начало строки. */
export const hasNonAutomaticWorkStart = (
  workStartCalcType?: string | null,
  isManualStartTime = false
): boolean => {
  // Ручная дата выделяет строку независимо от типа расчёта операции.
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
  // Старые ссылки по соседним операциям открывают новую объединённую группу.
  if (
    value === WorkStartCalcTypeFilter.byPrevOperation ||
    value === WorkStartCalcTypeFilter.byNextOperation
  ) {
    return WorkStartCalcTypeFilter.other;
  }

  if (includeBoardTasks && value === 'board') return 'board';

  // Неизвестные и множественные query-значения не должны скрывать задания.
  return value === WorkStartCalcTypeFilter.automatic ||
    value === WorkStartCalcTypeFilter.other
    ? value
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
