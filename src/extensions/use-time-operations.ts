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
  const hoursTime = Number((minutsTime / 60).toFixed(2));

  const labelMinutsTime = minutsTime * ordered;
  const labelHoursTime = Number((hoursTime * ordered).toFixed(2));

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
