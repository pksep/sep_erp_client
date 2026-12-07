import {
  type ModelOperation,
  timeComplitedForOperations
} from '@pksep/zod-shared';
import { getDurationFromMinutes } from '@/utils/time';

export const useNormTime = ({
  minutsTime,
  ordered
}: {
  minutsTime: number;
  ordered: number;
}): string => {
  // Форматируем только результат расчёта, сохраняя исходные нормы и количество.
  return getDurationFromMinutes(minutsTime * ordered);
};

export const getTimeToPoduction = (
  operations: ModelOperation[] | undefined
): number => {
  const timeToProduction = operations?.length
    ? timeComplitedForOperations(operations)
    : 0;

  return timeToProduction;
};

export const useTimeOperations = ({
  operations,
  ordered
}: {
  operations: ModelOperation[] | undefined;
  ordered: number;
}): string => {
  const minutsTime = getTimeToPoduction(operations);
  return useNormTime({
    minutsTime,
    ordered
  });
};
