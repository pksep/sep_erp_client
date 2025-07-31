import {
  type ModelOperation,
  timeComplitedForOperations
} from '@sep-erp-server/zod-shared';

export const useNormTime = ({
  minutsTime,
  ordered
}: {
  minutsTime: number;
  ordered: number;
}): string => {
  const labelHoursTime =
    minutsTime > 0
      ? Math.max(Number(((minutsTime * ordered) / 60).toFixed(2)), 0.01)
      : 0;
  const labelMinutsTime = minutsTime * ordered;

  return `${labelHoursTime} / ${labelMinutsTime}`;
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
